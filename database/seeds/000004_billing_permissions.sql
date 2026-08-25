-- Adds invoice/payment view and invoice cancellation permissions on top of
-- billing.invoice.create / billing.payment.create seeded in 000001 — that
-- file only anticipated writing, not viewing or cancelling. Safe to run
-- once, same as 000001/000002/000003; do not edit any of these files after
-- they have run against a real database.

INSERT INTO permissions (name, description) VALUES
    ('billing.invoice.view', 'View invoices'),
    ('billing.invoice.cancel', 'Cancel an unpaid invoice'),
    ('billing.payment.view', 'View payments');

-- SUPER_ADMIN gets every permission that exists at seed time, including
-- ones seeded by earlier files — mirrors the cross join in 000001/000002/000003.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN' AND p.name IN ('billing.invoice.view', 'billing.invoice.cancel', 'billing.payment.view');

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'billing.invoice.view', 'billing.invoice.cancel', 'billing.payment.view'
) WHERE r.name = 'CASHIER';

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name IN (
    'billing.invoice.view', 'billing.payment.view'
) WHERE r.name = 'ACCOUNTANT';
