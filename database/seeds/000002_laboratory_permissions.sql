-- Adds lab order permissions on top of the lab.results.* permissions seeded
-- in 000001 — that file only anticipated result entry, not the order/sample
-- workflow the laboratory module also needs. Safe to run once, same as
-- 000001; do not edit either file after it has run against a real database.

INSERT INTO permissions (name, description) VALUES
    ('lab.orders.view', 'View lab orders'),
    ('lab.orders.create', 'Create lab orders'),
    ('lab.orders.update', 'Update lab order status (sample collection, cancellation, etc.)');

-- SUPER_ADMIN gets every permission that exists at seed time, including
-- ones seeded by earlier files — mirrors the cross join in 000001.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN' AND p.name IN ('lab.orders.view', 'lab.orders.create', 'lab.orders.update');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'lab.orders.view', 'lab.orders.create'
) WHERE r.name = 'DOCTOR';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'lab.orders.view'
) WHERE r.name = 'NURSE';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'lab.orders.view', 'lab.orders.update'
) WHERE r.name = 'LAB_TECHNICIAN';
