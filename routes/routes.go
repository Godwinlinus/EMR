// Package routes wires every module's routes onto the Fiber app under
// /api/v1 (spec section 23), plus the unauthenticated health endpoints.
package routes

import (
	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"

	"emr-backend/internal/admissions"
	"emr-backend/internal/allergies"
	"emr-backend/internal/appointments"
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
	"emr-backend/websocket"
)

type Handlers struct {
	Auth           *auth.Handler
	Users          *users.Handler
	Roles          *roles.Handler
	Patients       *patients.Handler
	Appointments   *appointments.Handler
	Encounters     *encounters.Handler
	Vitals         *vitals.Handler
	Diagnoses      *diagnoses.Handler
	ClinicalNotes  *clinicalnotes.Handler
	MedicalHistory *medicalhistory.Handler
	Allergies      *allergies.Handler
	Laboratory     *laboratory.Handler
<<<<<<< HEAD
<<<<<<< HEAD
	Pharmacy       *pharmacy.Handler
	Billing        *billing.Handler
<<<<<<< HEAD
<<<<<<< HEAD
	Admissions     *admissions.Handler
	Inventory      *inventory.Handler
	Reports        *reports.Handler
	Notifications  *notifications.Handler
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
	Pharmacy       *pharmacy.Handler
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
	Admissions     *admissions.Handler
	Inventory      *inventory.Handler
	Reports        *reports.Handler
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
}

func Register(app *fiber.App, db *sqlx.DB, h Handlers, hub *websocket.Hub, jwtSecret string) {
	registerRoot(app)
<<<<<<< HEAD
<<<<<<< HEAD
=======
}

func Register(app *fiber.App, db *sqlx.DB, h Handlers, hub *websocket.Hub, jwtSecret string) {
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
=======
>>>>>>> bd73942 (feat: enhance authentication and API error handling)
=======
>>>>>>> origin/main
	registerHealth(app, db)

	api := app.Group("/api/v1")

	auth.RegisterRoutes(api, h.Auth)
	users.RegisterRoutes(api, h.Users, jwtSecret)
	roles.RegisterRoutes(api, h.Roles, jwtSecret)
	patients.RegisterRoutes(api, h.Patients, jwtSecret)
	appointments.RegisterRoutes(api, h.Appointments, jwtSecret)
	encounters.RegisterRoutes(api, h.Encounters, jwtSecret)
	vitals.RegisterRoutes(api, h.Vitals, jwtSecret)
	diagnoses.RegisterRoutes(api, h.Diagnoses, jwtSecret)
	clinicalnotes.RegisterRoutes(api, h.ClinicalNotes, jwtSecret)
	medicalhistory.RegisterRoutes(api, h.MedicalHistory, jwtSecret)
	allergies.RegisterRoutes(api, h.Allergies, jwtSecret)
	laboratory.RegisterRoutes(api, h.Laboratory, jwtSecret)
<<<<<<< HEAD
<<<<<<< HEAD
	pharmacy.RegisterRoutes(api, h.Pharmacy, jwtSecret)
	billing.RegisterRoutes(api, h.Billing, jwtSecret)
<<<<<<< HEAD
<<<<<<< HEAD
	admissions.RegisterRoutes(api, h.Admissions, jwtSecret)
	inventory.RegisterRoutes(api, h.Inventory, jwtSecret)
	reports.RegisterRoutes(api, h.Reports, jwtSecret)
	notifications.RegisterRoutes(api, h.Notifications, jwtSecret)
	websocket.RegisterRoutes(api, hub, jwtSecret)
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
	pharmacy.RegisterRoutes(api, h.Pharmacy, jwtSecret)
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
	admissions.RegisterRoutes(api, h.Admissions, jwtSecret)
	inventory.RegisterRoutes(api, h.Inventory, jwtSecret)
	reports.RegisterRoutes(api, h.Reports, jwtSecret)
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
}
