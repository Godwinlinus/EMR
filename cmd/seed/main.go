// cmd/seed applies the development/bootstrap seed files in database/seeds,
// in filename order, inside one transaction each. It is meant to be run
// once against a freshly migrated database — it is not idempotent, since
// seeds insert fixed rows (roles, permissions, the first admin account)
// rather than describing schema state.
package main

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"

	"github.com/jmoiron/sqlx"

	_ "github.com/go-sql-driver/mysql"

	"emr-backend/config"
	"emr-backend/pkg/logger"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		panic(err)
	}
	log := logger.New(cfg.LogLevel, cfg.AppEnv)

	// multiStatements is enabled only for this offline admin tool, since
	// seed files contain several statements per file; the running API
	// server's own DSN (config.DSN) never enables it, to keep the app's own
	// query paths limited to one statement per Exec call.
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?parseTime=true&loc=Local&multiStatements=true",
		cfg.DBUser, cfg.DBPassword, cfg.DBHost, cfg.DBPort, cfg.DBName)

	db, err := sqlx.Connect("mysql", dsn)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to database")
	}
	defer db.Close()

	entries, err := os.ReadDir("database/seeds")
	if err != nil {
		log.Fatal().Err(err).Msg("failed to read database/seeds")
	}

	var files []string
	for _, e := range entries {
		if !e.IsDir() && filepath.Ext(e.Name()) == ".sql" {
			files = append(files, e.Name())
		}
	}
	sort.Strings(files)

	for _, name := range files {
		path := filepath.Join("database/seeds", name)
		contents, err := os.ReadFile(path)
		if err != nil {
			log.Fatal().Err(err).Str("file", name).Msg("failed to read seed file")
		}

		tx, err := db.Beginx()
		if err != nil {
			log.Fatal().Err(err).Msg("failed to start transaction")
		}

		if _, err := tx.Exec(string(contents)); err != nil {
			tx.Rollback()
			log.Fatal().Err(err).Str("file", name).Msg("seed failed")
		}

		if err := tx.Commit(); err != nil {
			log.Fatal().Err(err).Str("file", name).Msg("failed to commit seed")
		}

		log.Info().Str("file", name).Msg("seed applied")
	}
}
