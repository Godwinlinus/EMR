# EMR Backend

Go + Fiber + MySQL modular monolith for a LAN-first Electronic Medical
Records system.

**Implemented:** Foundation, Auth/RBAC, Patients, Clinical (encounters,
vitals, diagnoses, clinical notes, medical history, allergies),
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
Appointments, Laboratory (orders, results), Pharmacy (prescriptions),
Billing (invoices, payments), Admissions (beds, admit/transfer/discharge),
Inventory (items, stock movements), Reports (patients/appointments/revenue
summaries), WebSockets (real-time push notifications).
**Not implemented:** Deployment.
<<<<<<< HEAD
<<<<<<< HEAD
=======
Appointments, Laboratory (orders, results).
**Not implemented:** Pharmacy, Billing, Admissions, Inventory,
Reports, WebSockets, Deployment.
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
Appointments, Laboratory (orders, results), Pharmacy (prescriptions).
**Not implemented:** Billing, Admissions, Inventory, Reports, WebSockets,
Deployment.
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
Appointments, Laboratory (orders, results), Pharmacy (prescriptions),
<<<<<<< HEAD
Billing (invoices, payments).
**Not implemented:** Admissions, Inventory, Reports, WebSockets, Deployment.
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
Billing (invoices, payments), Admissions (beds, admit/transfer/discharge),
Inventory (items, stock movements), Reports (patients/appointments/revenue
summaries).
**Not implemented:** WebSockets, Deployment.
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)

## Stack

- Go 1.26, Fiber v2, MySQL 8
- `sqlx`, `golang-jwt/jwt/v5`, `bcrypt`
- Hand-rolled SQL migration runner (`database/migrate.go`) — no external migration library
- `zerolog`

## Layout

```
cmd/server/       API entrypoint
cmd/seed/         one-shot seed runner
config/           env config + DB connection pool
database/         migration runner, migrations/, seeds/
internal/         one package per module, each: handler -> service -> repository
middleware/       request id, logging, recovery, auth, rbac, error handler
pkg/              response envelope, pagination, validation, typed errors, jwt, hashing, logger
routes/           route registration
websocket/        connection registry (Hub) + the /ws upgrade handler
```

## Setup

```sql
CREATE DATABASE emr CHARACTER SET utf8mb4;
CREATE USER 'emr_user'@'%' IDENTIFIED BY 'change-me';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON emr.* TO 'emr_user'@'%';
```

```
cp .env.example .env    # set DB_PASSWORD, JWT_SECRET
go run ./cmd/server      # applies pending migrations on boot
go run ./cmd/seed        # roles, permissions, admin account — run once
```

Seeded login: `admin` / `ChangeMe123!`, role `SUPER_ADMIN`. Rotate on first use.

```
go test ./...
```

---

## API Contract

Base URL: `/api/v1`. All routes except `/auth/*` and `/health*` require:

```
Authorization: Bearer <access_token>
```

**Success envelope**
```json
{ "success": true, "message": "string", "data": {}, "meta": {} }
```

**Error envelope**
```json
{ "success": false, "message": "string", "errors": { "field": "reason" } }
```

**Pagination** — `?page=1&limit=25` (max 200), returned in `meta`:
```json
{ "page": 1, "limit": 25, "total": 250, "total_pages": 10 }
```

Status codes: `400` validation, `401` unauthenticated, `403` unauthorized,
`404` not found, `409` conflict, `500` internal.

### Health (no auth)

```
GET  /health
GET  /health/live
GET  /health/ready        # checks DB connectivity
```

### Auth

```
POST /auth/login
  { username, password }
  -> { access_token, refresh_token, expires_in }

POST /auth/refresh
  { refresh_token }
  -> { access_token, refresh_token, expires_in }     # rotates the refresh token

POST /auth/logout
  { refresh_token }
```

### Users — `users.view` / `users.create` / `users.update`

```
GET   /users                          view    paginated
GET   /users/:id                      view
POST  /users                          create
  { username, email, password, full_name, phone, role_ids: [uint] }
PATCH /users/:id/status               update
  { status: active | inactive | suspended }
```

User response: `{ id, username, email, full_name, phone, status, roles, last_login_at, created_at }`

### Roles — `roles.view`

```
GET /roles          -> [{ id, name, description, created_at }]
GET /permissions     -> [{ id, name, description, created_at }]
```

### Patients — `patients.view` / `.create` / `.update` / `.archive`

```
GET   /patients?search=&include_archived=&page=&limit=      view    paginated
GET   /patients/:id                                          view
POST  /patients                                               create
PUT   /patients/:id                                            update
PATCH /patients/:id/archive                                    archive
  { reason }
```

`POST /patients` body:
```json
{
  "first_name": "", "middle_name": "", "last_name": "",
  "date_of_birth": "YYYY-MM-DD", "gender": "male|female|other",
  "phone": "", "email": "", "address_line": "", "state": "", "lga": "",
  "blood_group": "", "genotype": "", "marital_status": "single|married|divorced|widowed|other",
  "occupation": "",
  "emergency_contact_name": "", "emergency_contact_relationship": "", "emergency_contact_phone": "",
  "next_of_kin_name": "", "next_of_kin_relationship": "", "next_of_kin_phone": "",
  "hmo_provider": "", "hmo_number": "",
  "identifiers": [{ "type": "", "value": "" }],
  "force": false
}
```

`PUT /patients/:id` accepts the same body minus name/DOB/gender/identifiers/force.

Registration runs a duplicate check first (name + DOB, or phone, among
active patients). If candidates are found, responds `409` with
`data: [DuplicateCandidate]` instead of creating the record. Resend with
`"force": true` to proceed anyway.

Patient number format: `EMR-<year>-<6-digit sequence>`.

Patient response adds: `patient_number`, `status`, `identifiers: []`.

### Encounters — `encounters.view` / `.create` / `.update`

```
GET  /patients/:patientId/encounters?page=&limit=      view    paginated
POST /encounters                                         create
  { patient_id, provider_id, encounter_type, chief_complaint }
GET  /encounters/:id                                     view
PUT  /encounters/:id                                     update
  { status: in_progress|completed|cancelled, chief_complaint, notes }
```

Response: `{ id, patient_id, provider_id, encounter_type, status, chief_complaint, start_time, end_time, notes, created_at, updated_at }`

### Vitals — `vitals.view` / `.create`

```
GET  /encounters/:encounterId/vitals      view
GET  /patients/:patientId/vitals?page=&limit=      view    paginated
POST /vitals                                create
  {
    patient_id, encounter_id,
    temperature_celsius, blood_pressure_systolic, blood_pressure_diastolic,
    heart_rate, respiratory_rate, oxygen_saturation,
    weight_kg, height_cm, pain_score
  }
```

`bmi` is server-computed from `weight_kg`/`height_cm` when both are present.

### Diagnoses — `diagnoses.view` / `.create`

```
GET  /encounters/:encounterId/diagnoses      view
GET  /patients/:patientId/diagnoses?page=&limit=      view    paginated
POST /diagnoses                                create
  { patient_id, encounter_id, provider_id, diagnosis_type: primary|secondary, code, description, notes }
```

### Clinical notes — `clinical_notes.view` / `.create` / `.update`

```
GET  /encounters/:encounterId/clinical-notes      view
GET  /patients/:patientId/clinical-notes?page=&limit=      view    paginated
POST /clinical-notes                                create
  { patient_id, encounter_id, note_type, content }
PUT  /clinical-notes/:id                             update
  { content }
```

Updates overwrite `content` on the row but the prior content is preserved
in `audit_logs` (`old_data`/`new_data`) — full edit history is recoverable
from the audit trail, not the row itself.

### Medical history — `medical_history.view` / `.create`

```
GET   /patients/:patientId/medical-history      view
POST  /medical-history                            create
  { patient_id, condition_name, notes, diagnosed_date: "YYYY-MM-DD" }
PATCH /medical-history/:id/status                 create
  { status: resolved | archived, reason }
```

### Allergies — `allergies.view` / `.create` / `.archive`

```
GET   /patients/:patientId/allergies?include_archived=      view
POST  /allergies                                              create
  { patient_id, allergen, reaction, severity: mild|moderate|severe, notes }
PATCH /allergies/:id/archive                                   archive
  { reason }
```

### Appointments — `appointments.view` / `.create` / `.update` / `.cancel`

```
GET   /patients/:patientId/appointments?page=&limit=          view    paginated
GET   /providers/:providerId/appointments?date=YYYY-MM-DD     view    defaults to today
POST  /appointments                                             create
  { patient_id, provider_id, appointment_type, scheduled_start, scheduled_end, reason }   # RFC3339 timestamps
GET   /appointments/:id                                          view
PATCH /appointments/:id/status                                   update
  { status: checked_in | in_progress | completed | no_show }
PATCH /appointments/:id/reschedule                                update
  { scheduled_start, scheduled_end }
PATCH /appointments/:id/cancel                                    cancel
  { reason }
```

Booking and rescheduling lock the provider's overlapping-time-range rows
(`SELECT ... FOR UPDATE`) inside the write transaction — two concurrent
bookings for the same slot cannot both succeed. Returns `409` on conflict.

### Laboratory — `lab.orders.view` / `.create` / `.update`, `lab.results.view` / `.create`

```
POST  /lab-orders                                                create
  { patient_id, encounter_id, provider_id, test_name, test_code, priority: routine|urgent, notes }
GET   /lab-orders/:id                                              view
GET   /patients/:patientId/lab-orders?page=&limit=                 view    paginated
GET   /encounters/:encounterId/lab-orders                          view
PATCH /lab-orders/:id/status                                        update
  { status: sample_collected | in_progress | completed | cancelled, reason }   # reason required when cancelling

POST  /lab-results                                                 create
  { lab_order_id, result_value, unit, reference_range, abnormal_flag: normal|abnormal|critical, notes }
GET   /lab-orders/:orderId/results                                  view
GET   /patients/:patientId/lab-results?page=&limit=                 view    paginated
```

Recording a result (`POST /lab-results`) marks its order `completed` in the
same transaction — an order only reaches `completed` this way, never through
`PATCH /lab-orders/:id/status`, so a completed order always has a result.

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
### Pharmacy — `pharmacy.prescriptions.view` / `.create` / `.dispense` / `.cancel`

```
POST  /prescriptions                                                create
  { patient_id, encounter_id, provider_id, medication_name, dosage, frequency, duration, route, quantity, instructions }
GET   /prescriptions/:id                                             view
GET   /patients/:patientId/prescriptions?page=&limit=                view    paginated
GET   /encounters/:encounterId/prescriptions                         view
PATCH /prescriptions/:id/dispense                                     dispense
PATCH /prescriptions/:id/cancel                                       cancel
  { reason }
```

A prescription starts `pending` and moves to exactly one final state,
`dispensed` or `cancelled` — both write endpoints only affect a `pending`
row, so a dispensed prescription can't later be cancelled or re-dispensed.

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
### Billing — `billing.invoice.view` / `.create` / `.cancel`, `billing.payment.view` / `.create`

```
POST  /invoices                                                      create
  { patient_id, encounter_id, notes, items: [{ description, quantity, unit_price }] }
GET   /invoices/:id                                                   view
GET   /invoices/:id/items                                             view
GET   /patients/:patientId/invoices?page=&limit=                      view    paginated
PATCH /invoices/:id/cancel                                             cancel
  { reason }

POST  /payments                                                       create
  { invoice_id, amount, method: cash|card|transfer|hmo|other, reference }
GET   /invoices/:id/payments                                          view
GET   /patients/:patientId/payments?page=&limit=                      view    paginated
```

`total_amount` is computed server-side as the sum of `items` at creation —
never taken from client input. Cancelling only works on an `unpaid` invoice
with zero payments recorded. Recording a payment locks the invoice row
(`SELECT ... FOR UPDATE`) for the write, rejects any amount exceeding the
remaining balance (`total_amount - amount_paid`), and moves the invoice to
`partially_paid` or `paid` accordingly — the same transactional pattern as
lab order completion.

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
### Admissions — `admissions.view` / `.create` / `.update` / `.discharge`

```
POST  /beds                                                        create
  { ward_name, bed_number }
GET   /beds?status=available|occupied|maintenance                  view

POST  /admissions                                                  create
  { patient_id, bed_id, provider_id, admission_reason }
GET   /admissions/:id                                               view
GET   /admissions?status=admitted|discharged                        view    defaults to admitted (ward census)
GET   /patients/:patientId/admissions?page=&limit=                  view    paginated
PATCH /admissions/:id/transfer                                       update
  { bed_id }
PATCH /admissions/:id/discharge                                      discharge
  { discharge_summary }
```

Admitting and transferring lock the bed row(s) (`SELECT ... FOR UPDATE`) for
the write, so two concurrent admissions/transfers can't both claim the same
bed — the same conflict-prevention pattern as appointment booking. A
transfer locks both the old and new bed in ascending-id order to avoid
deadlocking against a concurrent transfer in the other direction. Discharge
frees the bed; only `admitted` admissions can be transferred or discharged.

### Inventory — `inventory.items.view` / `.create`, `inventory.stock.view` / `.create`

```
POST  /inventory-items                                              create
  { name, category, unit, reorder_level }
GET   /inventory-items?category=&low_stock=&page=&limit=            view    paginated
GET   /inventory-items/:id                                          view

POST  /stock-movements                                              create
  { item_id, type: receipt|issue|adjustment, quantity, reason }
GET   /inventory-items/:id/movements                                view
```

`quantity_on_hand` is never written directly — only ever changed by applying
a stock movement inside a locked transaction. For `receipt`/`issue`,
`quantity` is a positive magnitude and the server applies the sign
(`+`/`-`); for `adjustment` it's a signed correction applied as-is. A
movement that would take `quantity_on_hand` below zero is rejected.

### Reports — `reports.view`

```
GET /reports/patients-summary?from=YYYY-MM-DD&to=YYYY-MM-DD
GET /reports/appointments-summary?from=YYYY-MM-DD&to=YYYY-MM-DD
GET /reports/revenue-summary?from=YYYY-MM-DD&to=YYYY-MM-DD
```

Read-only aggregate queries over existing tables — no new rows of their
own, `from`/`to` are both required and `to` is inclusive of that whole day.
`revenue-summary` returns `total_invoiced`, `total_collected`,
`outstanding`, and `collected_by_method`.

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
### WebSockets / Notifications

```
GET /ws?token=<access_token>                                          connect (WebSocket upgrade)

GET   /notifications?unread_only=&page=&limit=      view    paginated, always the caller's own
PATCH /notifications/:id/read                          mark read
PATCH /notifications/read-all                           mark all read
```

`GET /ws` is a WebSocket upgrade, not a normal REST call — the access
token travels as `?token=` because a browser's native WebSocket API can't
set an `Authorization` header on the upgrade request (a header is still
accepted too, for clients that can set one). Once connected, the server
pushes JSON frames shaped `{ "event": "notification", "notification": {...} }`
whenever an event targets that user. No dedicated permission gates
`/notifications` — it's always scoped to the caller's own rows via the
access token, same as "my profile" would be.

A notification is always persisted first, then pushed live on a
best-effort basis — a push failure (e.g. the user isn't currently
connected) is logged and swallowed, never surfaced to the caller, so the
business operation that triggered it (recording a lab result, say) always
succeeds independently of delivery. `GET /notifications` is the fallback
for anything missed while offline.

Three events currently fire, each from the module whose action causes it:

- `lab_result_ready` — recording a lab result notifies the order's `provider_id` (the ordering doctor).
- `prescription_pending` — creating a prescription notifies every active user holding the `PHARMACIST` role.
- `admission_alert` — admitting a patient notifies every active user holding the `NURSE` role.

<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
>>>>>>> 133489e (Worked on Pharmacy Module and db migrations)
=======
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
=======
>>>>>>> 7fca862 (Worked on a fix for some bugs, Added Websockets and Notificatins)
=======
>>>>>>> 642d841 (Worked on a fix for some bugs, Added Websockets and Notifications)
---

## Conventions

- Migrations: `database/migrations/NNNNNN_name.{up,down}.sql`. Never edit an applied one — add a new migration.
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
- Multi-table writes go through a DB transaction (`internal/patients/repository.go:Create`, `internal/appointments/repository.go:Create`, `internal/laboratory/repository.go:CreateResult`, `internal/billing/repository.go:Create`/`CreatePayment`, `internal/admissions/repository.go:Create`/`Transfer`/`Discharge`, `internal/inventory/repository.go:CreateMovement`).
=======
- Multi-table writes go through a DB transaction (`internal/patients/repository.go:Create`, `internal/appointments/repository.go:Create`, `internal/laboratory/repository.go:CreateResult`).
>>>>>>> 213ff5e (Worked on laboratory and some db migrations)
=======
- Multi-table writes go through a DB transaction (`internal/patients/repository.go:Create`, `internal/appointments/repository.go:Create`, `internal/laboratory/repository.go:CreateResult`, `internal/billing/repository.go:Create`/`CreatePayment`).
>>>>>>> 2a6e37f (Worked on Patients and Billing Module)
=======
- Multi-table writes go through a DB transaction (`internal/patients/repository.go:Create`, `internal/appointments/repository.go:Create`, `internal/laboratory/repository.go:CreateResult`, `internal/billing/repository.go:Create`/`CreatePayment`, `internal/admissions/repository.go:Create`/`Transfer`/`Discharge`, `internal/inventory/repository.go:CreateMovement`).
>>>>>>> c62132c (Worked on Reports, Admissions and Inventory Module)
- Only `internal/audit` writes to `audit_logs`. It's insert-only.
- `pkg/jwtauth` is separate from `internal/auth` to avoid an import cycle (`internal/auth` -> `internal/users` -> `middleware` -> `internal/auth`). Keep `AccessClaims`/`ParseAccessToken` there.
- Clinical/financial records are archived (`status` + `archived_at/by/reason`), never hard-deleted.
- `websocket` (the connection registry/Hub) has no `internal/*` dependencies, same reasoning as `pkg/jwtauth`: `internal/notifications` depends on it to push, so it must not depend back. A module that wants to notify a user takes `*notifications.Service` as a constructor dependency (see `internal/laboratory`, `internal/pharmacy`, `internal/admissions`) and calls `Notify`/`NotifyRole` after its own write succeeds — never inside the same DB transaction, and never returning an error, so a notification failure can't fail the write that triggered it.
- Route registration: attach auth per-route or via `router.Group("/prefix", auth)`, never `router.Group("", auth)` — an empty-prefix group matches every path on the shared router, silently leaking that middleware onto every route registered after it.
