-- Development/initial-deployment seed: base roles, granular permissions,
-- and a single SUPER_ADMIN account to bootstrap the system through the API.
-- Do NOT seed fake patient records here (spec section 32) — this file is
-- safe to run against production once.

INSERT INTO roles (name, description) VALUES
    ('SUPER_ADMIN', 'Full system access'),
    ('ADMIN', 'Facility administrator'),
    ('DOCTOR', 'Physician'),
    ('NURSE', 'Nursing staff'),
    ('RECEPTIONIST', 'Front desk / registration'),
    ('LAB_TECHNICIAN', 'Laboratory staff'),
    ('PHARMACIST', 'Pharmacy staff'),
    ('CASHIER', 'Billing / payments'),
    ('ACCOUNTANT', 'Finance'),
    ('INVENTORY_MANAGER', 'Inventory / supplies');

INSERT INTO permissions (name, description) VALUES
    ('users.view', 'View user accounts'),
    ('users.create', 'Create user accounts'),
    ('users.update', 'Update user accounts'),
    ('roles.view', 'View roles and permissions'),
    ('patients.view', 'View patients'),
    ('patients.create', 'Register patients'),
    ('patients.update', 'Update patient records'),
    ('patients.archive', 'Archive (soft-delete) patient records'),
    ('appointments.view', 'View appointments'),
    ('appointments.create', 'Book appointments'),
    ('appointments.update', 'Update / reschedule appointments'),
    ('appointments.cancel', 'Cancel appointments'),
    ('encounters.view', 'View encounters'),
    ('encounters.create', 'Create encounters'),
    ('encounters.update', 'Update encounters'),
    ('vitals.view', 'View vitals'),
    ('vitals.create', 'Record vitals'),
    ('diagnoses.view', 'View diagnoses'),
    ('diagnoses.create', 'Record diagnoses'),
    ('clinical_notes.view', 'View clinical notes'),
    ('clinical_notes.create', 'Create clinical notes'),
    ('clinical_notes.update', 'Amend clinical notes'),
    ('medical_history.view', 'View medical history'),
    ('medical_history.create', 'Record medical history'),
    ('allergies.view', 'View allergies'),
    ('allergies.create', 'Record allergies'),
    ('allergies.archive', 'Archive allergy records'),
    ('lab.results.view', 'View lab results'),
    ('lab.results.create', 'Create lab results'),
    ('pharmacy.prescriptions.view', 'View prescriptions'),
    ('pharmacy.prescriptions.dispense', 'Dispense prescriptions'),
    ('billing.invoice.create', 'Create invoices'),
    ('billing.payment.create', 'Record payments');

-- SUPER_ADMIN gets every permission that exists at seed time.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name = 'SUPER_ADMIN';

-- Sensible starting defaults for the other seeded roles. These are just a
-- bootstrap — an admin can rework them later once role/permission
-- management endpoints exist; the point is that a freshly seeded system
-- isn't useless outside SUPER_ADMIN.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'users.view', 'users.create', 'users.update', 'roles.view', 'patients.view'
) WHERE r.name = 'ADMIN';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'patients.view', 'patients.create', 'patients.update',
    'appointments.view', 'appointments.create', 'appointments.update', 'appointments.cancel'
) WHERE r.name = 'RECEPTIONIST';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'patients.view', 'appointments.view', 'appointments.update',
    'encounters.view', 'encounters.create', 'encounters.update',
    'vitals.view', 'vitals.create', 'diagnoses.view', 'diagnoses.create',
    'clinical_notes.view', 'clinical_notes.create', 'clinical_notes.update',
    'medical_history.view', 'medical_history.create', 'allergies.view', 'allergies.create', 'allergies.archive',
    'lab.results.view', 'pharmacy.prescriptions.view'
) WHERE r.name = 'DOCTOR';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'patients.view', 'encounters.view', 'encounters.create',
    'vitals.view', 'vitals.create', 'clinical_notes.view', 'clinical_notes.create',
    'medical_history.view', 'medical_history.create', 'allergies.view', 'allergies.create'
) WHERE r.name = 'NURSE';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'patients.view', 'lab.results.view', 'lab.results.create'
) WHERE r.name = 'LAB_TECHNICIAN';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'patients.view', 'pharmacy.prescriptions.view', 'pharmacy.prescriptions.dispense'
) WHERE r.name = 'PHARMACIST';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'patients.view', 'billing.invoice.create', 'billing.payment.create'
) WHERE r.name = 'CASHIER';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'billing.payment.create'
) WHERE r.name = 'ACCOUNTANT';

-- Default admin login: admin / ChangeMe123! — bcrypt hash below.
-- MUST be rotated immediately after first login in any real deployment.
INSERT INTO users (username, email, password_hash, full_name, status) VALUES
    ('admin', 'admin@example.com', '$2a$12$1WtDagQ9TddCfnH2SREhf.mhzkFQ7PY3p/aAG.8WDV0ai0PfjcHPC', 'System Administrator', 'active');

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u CROSS JOIN roles r WHERE u.username = 'admin' AND r.name = 'SUPER_ADMIN';
