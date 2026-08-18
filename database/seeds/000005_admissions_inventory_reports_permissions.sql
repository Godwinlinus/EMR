-- Permissions for the three modules that had no pre-seeded hints in
-- 000001 (Admissions, Inventory, Reports) — unlike lab/pharmacy/billing,
-- there was nothing to build on here, so these names are new. Safe to run
-- once, same as 000001-000004; do not edit any of these files after they
-- have run against a real database.

INSERT INTO permissions (name, description) VALUES
    ('admissions.view', 'View admissions and bed status'),
    ('admissions.create', 'Admit a patient'),
    ('admissions.update', 'Transfer an admitted patient to a different bed'),
    ('admissions.discharge', 'Discharge an admitted patient'),
    ('inventory.items.view', 'View inventory items'),
    ('inventory.items.create', 'Create inventory catalog items'),
    ('inventory.stock.view', 'View stock movement history'),
    ('inventory.stock.create', 'Record stock receipts, issues, and adjustments'),
    ('reports.view', 'View operational and financial reports');

-- SUPER_ADMIN gets every permission that exists at seed time, including
-- ones seeded by earlier files — mirrors the cross join in 000001-000004.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN' AND p.name IN (
    'admissions.view', 'admissions.create', 'admissions.update', 'admissions.discharge',
    'inventory.items.view', 'inventory.items.create', 'inventory.stock.view', 'inventory.stock.create',
    'reports.view'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'admissions.view', 'admissions.create', 'admissions.discharge'
) WHERE r.name = 'DOCTOR';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'admissions.view', 'admissions.update',
    'inventory.items.view', 'inventory.stock.view', 'inventory.stock.create'
) WHERE r.name = 'NURSE';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'inventory.items.view', 'inventory.items.create', 'inventory.stock.view', 'inventory.stock.create'
) WHERE r.name = 'INVENTORY_MANAGER';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'admissions.view', 'inventory.items.view', 'reports.view'
) WHERE r.name = 'ADMIN';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'reports.view'
) WHERE r.name = 'ACCOUNTANT';
