-- Adds prescription create/cancel permissions on top of the
-- pharmacy.prescriptions.view/.dispense permissions seeded in 000001 — that
-- file only anticipated viewing and dispensing, not the doctor's side of
-- writing and cancelling a prescription. Safe to run once, same as 000001
-- and 000002; do not edit any of these files after they have run against a
-- real database.

INSERT INTO permissions (name, description) VALUES
    ('pharmacy.prescriptions.create', 'Prescribe medication'),
    ('pharmacy.prescriptions.cancel', 'Cancel a prescription before it is dispensed');

-- SUPER_ADMIN gets every permission that exists at seed time, including
-- ones seeded by earlier files — mirrors the cross join in 000001/000002.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN' AND p.name IN ('pharmacy.prescriptions.create', 'pharmacy.prescriptions.cancel');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'pharmacy.prescriptions.create', 'pharmacy.prescriptions.cancel'
) WHERE r.name = 'DOCTOR';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'pharmacy.prescriptions.cancel'
) WHERE r.name = 'PHARMACIST';
