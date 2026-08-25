// Package database implements the version-controlled migration runner (spec
// section 31). Migrations live in database/migrations as paired
// NNNNNN_name.up.sql / NNNNNN_name.down.sql files and must never be edited
// once applied — add a new migration instead.
//
// This is a small hand-rolled runner rather than a third-party migration
// library: the project's own spec instructs against unnecessary
// dependencies, and "apply pending .sql files in order, track what's been
// applied" doesn't warrant pulling in a library whose own dependency tree
// (Docker client, OpenTelemetry, every SQL driver it supports) dwarfs the
// application itself.
package database

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
)

const migrationsDir = "database/migrations"

var migrationFilePattern = regexp.MustCompile(`^(\d+)_(.+)\.(up|down)\.sql$`)

type migrationFile struct {
	version int
	name    string
	path    string
}

func ensureMigrationsTable(db *sql.DB) error {
	_, err := db.Exec(`
		CREATE TABLE IF NOT EXISTS schema_migrations (
			version BIGINT UNSIGNED PRIMARY KEY,
			name VARCHAR(255) NOT NULL,
			applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
	return err
}

func loadMigrations(direction string) ([]migrationFile, error) {
	entries, err := os.ReadDir(migrationsDir)
	if err != nil {
		return nil, fmt.Errorf("read migrations dir: %w", err)
	}

	var files []migrationFile
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		m := migrationFilePattern.FindStringSubmatch(e.Name())
		if m == nil || m[3] != direction {
			continue
		}
		version, err := strconv.Atoi(m[1])
		if err != nil {
			continue
		}
		files = append(files, migrationFile{
			version: version,
			name:    m[2],
			path:    filepath.Join(migrationsDir, e.Name()),
		})
	}

	sort.Slice(files, func(i, j int) bool { return files[i].version < files[j].version })
	return files, nil
}

func appliedVersions(db *sql.DB) (map[int]bool, error) {
	rows, err := db.Query(`SELECT version FROM schema_migrations`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	applied := make(map[int]bool)
	for rows.Next() {
		var v int
		if err := rows.Scan(&v); err != nil {
			return nil, err
		}
		applied[v] = true
	}
	return applied, rows.Err()
}

// MigrateUp applies every pending "up" migration, in version order, each
// inside its own transaction. Safe to call on every server boot: it is a
// no-op once the schema is current.
func MigrateUp(db *sql.DB, _ string) error {
	if err := ensureMigrationsTable(db); err != nil {
		return fmt.Errorf("ensure schema_migrations table: %w", err)
	}

	files, err := loadMigrations("up")
	if err != nil {
		return err
	}

	applied, err := appliedVersions(db)
	if err != nil {
		return fmt.Errorf("read applied migrations: %w", err)
	}

	for _, f := range files {
		if applied[f.version] {
			continue
		}
		if err := applyFile(db, f); err != nil {
			return fmt.Errorf("apply migration %06d_%s: %w", f.version, f.name, err)
		}
	}
	return nil
}

func applyFile(db *sql.DB, f migrationFile) error {
	contents, err := os.ReadFile(f.path)
	if err != nil {
		return err
	}

	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	for _, stmt := range splitStatements(string(contents)) {
		if _, err := tx.Exec(stmt); err != nil {
			return err
		}
	}

	if _, err := tx.Exec(`INSERT INTO schema_migrations (version, name) VALUES (?, ?)`, f.version, f.name); err != nil {
		return err
	}

	return tx.Commit()
}

// MigrateDown rolls back the single most recently applied migration using
// its paired .down.sql file.
func MigrateDown(db *sql.DB, _ string) error {
	if err := ensureMigrationsTable(db); err != nil {
		return fmt.Errorf("ensure schema_migrations table: %w", err)
	}

	var version int
	var name string
	err := db.QueryRow(`SELECT version, name FROM schema_migrations ORDER BY version DESC LIMIT 1`).Scan(&version, &name)
	if err == sql.ErrNoRows {
		return nil
	}
	if err != nil {
		return fmt.Errorf("find last applied migration: %w", err)
	}

	downFiles, err := loadMigrations("down")
	if err != nil {
		return err
	}

	var target *migrationFile
	for i := range downFiles {
		if downFiles[i].version == version {
			target = &downFiles[i]
			break
		}
	}
	if target == nil {
		return fmt.Errorf("no down migration found for version %06d_%s", version, name)
	}

	contents, err := os.ReadFile(target.path)
	if err != nil {
		return err
	}

	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	for _, stmt := range splitStatements(string(contents)) {
		if _, err := tx.Exec(stmt); err != nil {
			return err
		}
	}

	if _, err := tx.Exec(`DELETE FROM schema_migrations WHERE version = ?`, version); err != nil {
		return err
	}

	return tx.Commit()
}

// splitStatements does a naive split on ";" — sufficient for the simple
// CREATE TABLE / DDL statements migrations contain, none of which embed a
// semicolon inside a string literal.
func splitStatements(sqlText string) []string {
	parts := strings.Split(sqlText, ";")
	var statements []string
	for _, p := range parts {
		if s := strings.TrimSpace(p); s != "" {
			statements = append(statements, s)
		}
	}
	return statements
}
