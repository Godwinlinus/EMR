package main

import (
	"context"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/helmet"

	"emr-backend/config"
	"emr-backend/database"
	"emr-backend/internal/admissions"
	"emr-backend/internal/allergies"
	"emr-backend/internal/appointments"
	"emr-backend/internal/audit"
	"emr-backend/internal/auth"
	"emr-backend/internal/billing"
	clinicalnotes "emr-backend/internal/clinical_notes"
	"emr-backend/internal/diagnoses"
	"emr-backend/internal/encounters"
<<<<<<< HEAD
<<<<<<< HEAD
	"emr-backend/internal/inventory"
=======
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
	"emr-backend/internal/inventory"
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
	"emr-backend/internal/laboratory"
	medicalhistory "emr-backend/internal/medical_history"
	"emr-backend/internal/notifications"
	"emr-backend/internal/patients"
	"emr-backend/internal/pharmacy"
<<<<<<< HEAD
<<<<<<< HEAD
	"emr-backend/internal/reports"
=======
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
	"emr-backend/internal/reports"
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
	"emr-backend/internal/roles"
	"emr-backend/internal/users"
	"emr-backend/internal/vitals"
	"emr-backend/middleware"
	"emr-backend/pkg/logger"
	"emr-backend/routes"
	"emr-backend/websocket"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		panic(err)
	}

	log := logger.New(cfg.LogLevel, cfg.AppEnv)

	db, err := config.NewDB(cfg)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to database")
	}
	defer db.Close()

	// Safe to run on every boot: a no-op once the schema is current, and the
	// project explicitly requires every schema change to go through a
	// version-controlled migration rather than manual DDL (spec section 31).
	if err := database.MigrateUp(db.DB, cfg.DBName); err != nil {
		log.Fatal().Err(err).Msg("failed to run migrations")
	}
	log.Info().Msg("database migrations up to date")

	auditSvc := audit.NewService(db, log)

	hub := websocket.NewHub(log)
	notificationsRepo := notifications.NewRepository(db)
	notificationsSvc := notifications.NewService(notificationsRepo, hub, log)
	notificationsHandler := notifications.NewHandler(notificationsSvc)

	usersRepo := users.NewRepository(db)
	usersSvc := users.NewService(usersRepo, auditSvc)
	usersHandler := users.NewHandler(usersSvc)

	rolesRepo := roles.NewRepository(db)
	rolesHandler := roles.NewHandler(rolesRepo)

	authRepo := auth.NewRepository(db)
	authSvc := auth.NewService(authRepo, usersRepo, auditSvc, cfg.JWTSecret, cfg.JWTAccessExpiry, cfg.JWTRefreshExpiry)
	authHandler := auth.NewHandler(authSvc)

	patientsRepo := patients.NewRepository(db)
	patientsSvc := patients.NewService(patientsRepo, auditSvc)
	patientsHandler := patients.NewHandler(patientsSvc)

	appointmentsRepo := appointments.NewRepository(db)
	appointmentsSvc := appointments.NewService(appointmentsRepo, auditSvc)
	appointmentsHandler := appointments.NewHandler(appointmentsSvc)

	encountersRepo := encounters.NewRepository(db)
	encountersSvc := encounters.NewService(encountersRepo, auditSvc)
	encountersHandler := encounters.NewHandler(encountersSvc)

	vitalsRepo := vitals.NewRepository(db)
	vitalsSvc := vitals.NewService(vitalsRepo, auditSvc)
	vitalsHandler := vitals.NewHandler(vitalsSvc)

	diagnosesRepo := diagnoses.NewRepository(db)
	diagnosesSvc := diagnoses.NewService(diagnosesRepo, auditSvc)
	diagnosesHandler := diagnoses.NewHandler(diagnosesSvc)

	clinicalNotesRepo := clinicalnotes.NewRepository(db)
	clinicalNotesSvc := clinicalnotes.NewService(clinicalNotesRepo, auditSvc)
	clinicalNotesHandler := clinicalnotes.NewHandler(clinicalNotesSvc)

	medicalHistoryRepo := medicalhistory.NewRepository(db)
	medicalHistorySvc := medicalhistory.NewService(medicalHistoryRepo, auditSvc)
	medicalHistoryHandler := medicalhistory.NewHandler(medicalHistorySvc)

	allergiesRepo := allergies.NewRepository(db)
	allergiesSvc := allergies.NewService(allergiesRepo, auditSvc)
	allergiesHandler := allergies.NewHandler(allergiesSvc)

	laboratoryRepo := laboratory.NewRepository(db)
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	laboratorySvc := laboratory.NewService(laboratoryRepo, auditSvc, notificationsSvc)
	laboratoryHandler := laboratory.NewHandler(laboratorySvc)

	pharmacyRepo := pharmacy.NewRepository(db)
	pharmacySvc := pharmacy.NewService(pharmacyRepo, auditSvc, notificationsSvc)
	pharmacyHandler := pharmacy.NewHandler(pharmacySvc)

	billingRepo := billing.NewRepository(db)
	billingSvc := billing.NewService(billingRepo, auditSvc)
	billingHandler := billing.NewHandler(billingSvc)

	admissionsRepo := admissions.NewRepository(db)
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
	admissionsSvc := admissions.NewService(admissionsRepo, auditSvc, notificationsSvc)
=======
	admissionsSvc := admissions.NewService(admissionsRepo, auditSvc)
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
	admissionsSvc := admissions.NewService(admissionsRepo, auditSvc, notificationsSvc)
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
	admissionsSvc := admissions.NewService(admissionsRepo, auditSvc, notificationsSvc)
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
	admissionsHandler := admissions.NewHandler(admissionsSvc)

	inventoryRepo := inventory.NewRepository(db)
	inventorySvc := inventory.NewService(inventoryRepo, auditSvc)
	inventoryHandler := inventory.NewHandler(inventorySvc)

	reportsRepo := reports.NewRepository(db)
	reportsHandler := reports.NewHandler(reportsRepo)

<<<<<<< HEAD
=======
	laboratorySvc := laboratory.NewService(laboratoryRepo, auditSvc)
	laboratoryHandler := laboratory.NewHandler(laboratorySvc)

<<<<<<< HEAD
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
	pharmacyRepo := pharmacy.NewRepository(db)
	pharmacySvc := pharmacy.NewService(pharmacyRepo, auditSvc)
	pharmacyHandler := pharmacy.NewHandler(pharmacySvc)

<<<<<<< HEAD
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
	billingRepo := billing.NewRepository(db)
	billingSvc := billing.NewService(billingRepo, auditSvc)
	billingHandler := billing.NewHandler(billingSvc)

>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
	app := fiber.New(fiber.Config{
		AppName:      cfg.AppName,
		ErrorHandler: middleware.NewErrorHandler(log),
		// Every endpoint takes small JSON bodies; the 4MB default is far more
		// than any of them need and only widens the memory-exhaustion surface.
		BodyLimit:             1 * 1024 * 1024,
		DisableStartupMessage: cfg.AppEnv == "production",
	})

	app.Use(middleware.RequestID())
	app.Use(middleware.Recovery(log))
	app.Use(middleware.Logger(log))
	app.Use(helmet.New(helmet.Config{
		XFrameOptions:  "DENY",
		ReferrerPolicy: "no-referrer",
		// This API is consumed cross-origin by the SPA by design, so the
		// helmet default of same-origin CORP/COEP is wrong here. CORS is what
		// actually gates access; these two would only mislead.
		CrossOriginResourcePolicy: "cross-origin",
		CrossOriginEmbedderPolicy: "unsafe-none",
		// Nothing here is a browser-rendered document, so lock scripting off
		// entirely for the error pages Fiber can still emit.
		ContentSecurityPolicy: "default-src 'none'; frame-ancestors 'none'",
		// Enabled only under TLS, so it is inert in local HTTP development.
		HSTSMaxAge: 31536000,
	}))
	app.Use(cors.New(cors.Config{
		AllowOrigins: cfg.CORSOrigins,
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, PATCH, DELETE, OPTIONS",
	}))

	routes.Register(app, db, routes.Handlers{
		Auth:           authHandler,
		Users:          usersHandler,
		Roles:          rolesHandler,
		Patients:       patientsHandler,
		Appointments:   appointmentsHandler,
		Encounters:     encountersHandler,
		Vitals:         vitalsHandler,
		Diagnoses:      diagnosesHandler,
		ClinicalNotes:  clinicalNotesHandler,
		MedicalHistory: medicalHistoryHandler,
		Allergies:      allergiesHandler,
		Laboratory:     laboratoryHandler,
<<<<<<< HEAD
<<<<<<< HEAD
		Pharmacy:       pharmacyHandler,
		Billing:        billingHandler,
<<<<<<< HEAD
<<<<<<< HEAD
		Admissions:     admissionsHandler,
		Inventory:      inventoryHandler,
		Reports:        reportsHandler,
		Notifications:  notificationsHandler,
	}, hub, cfg.JWTSecret)
<<<<<<< HEAD
<<<<<<< HEAD
=======
=======
		Pharmacy:       pharmacyHandler,
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
		Admissions:     admissionsHandler,
		Inventory:      inventoryHandler,
		Reports:        reportsHandler,
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
	}, cfg.JWTSecret)
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)

	go func() {
		log.Info().Str("addr", cfg.Addr()).Msg("starting server")
		if err := app.Listen(cfg.Addr()); err != nil {
			log.Fatal().Err(err).Msg("server stopped")
		}
	}()

	// Graceful shutdown: let in-flight requests finish instead of dropping
	// them when the process receives SIGINT/SIGTERM.
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, os.Interrupt, syscall.SIGTERM)
	<-quit

	log.Info().Msg("shutting down server")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := app.ShutdownWithContext(ctx); err != nil {
		log.Error().Err(err).Msg("error during shutdown")
	}
}
