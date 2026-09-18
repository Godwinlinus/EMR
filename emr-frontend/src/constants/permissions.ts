export const PERMISSIONS = {
    USERS_VIEW: "users.view",
    USERS_CREATE: "users.create",
    USERS_UPDATE: "users.update",

    ROLES_VIEW: "roles.view",

    PATIENTS_VIEW: "patients.view",
    PATIENTS_CREATE: "patients.create",
    PATIENTS_UPDATE: "patients.update",
    PATIENTS_ARCHIVE: "patients.archive",

    APPOINTMENTS_VIEW: "appointments.view",
    APPOINTMENTS_CREATE: "appointments.create",
    APPOINTMENTS_UPDATE: "appointments.update",
    APPOINTMENTS_CANCEL: "appointments.cancel",

    ENCOUNTERS_VIEW: "encounters.view",
    ENCOUNTERS_CREATE: "encounters.create",
    ENCOUNTERS_UPDATE: "encounters.update",

    VITALS_VIEW: "vitals.view",
    VITALS_CREATE: "vitals.create",

    DIAGNOSES_VIEW: "diagnoses.view",
    DIAGNOSES_CREATE: "diagnoses.create",

    CLINICAL_NOTES_VIEW: "clinical_notes.view",
    CLINICAL_NOTES_CREATE: "clinical_notes.create",
    CLINICAL_NOTES_UPDATE: "clinical_notes.update",

    MEDICAL_HISTORY_VIEW: "medical_history.view",
    MEDICAL_HISTORY_CREATE: "medical_history.create",

    ALLERGIES_VIEW: "allergies.view",
    ALLERGIES_CREATE: "allergies.create",
    ALLERGIES_ARCHIVE: "allergies.archive",

    LAB_RESULTS_VIEW: "lab.results.view",
    LAB_RESULTS_CREATE: "lab.results.create",
    LAB_ORDERS_VIEW: "lab.orders.view",
    LAB_ORDERS_CREATE: "lab.orders.create",
    LAB_ORDERS_UPDATE: "lab.orders.update",

    PHARMACY_PRESCRIPTIONS_VIEW: "pharmacy.prescriptions.view",
    PHARMACY_PRESCRIPTIONS_CREATE: "pharmacy.prescriptions.create",
    PHARMACY_PRESCRIPTIONS_DISPENSE: "pharmacy.prescriptions.dispense",
    PHARMACY_PRESCRIPTIONS_CANCEL: "pharmacy.prescriptions.cancel",

    BILLING_INVOICE_VIEW: "billing.invoice.view",
    BILLING_INVOICE_CREATE: "billing.invoice.create",
    BILLING_INVOICE_CANCEL: "billing.invoice.cancel",
    BILLING_PAYMENT_VIEW: "billing.payment.view",
    BILLING_PAYMENT_CREATE: "billing.payment.create",

    ADMISSIONS_VIEW: "admissions.view",
    ADMISSIONS_CREATE: "admissions.create",
    ADMISSIONS_UPDATE: "admissions.update",
    ADMISSIONS_DISCHARGE: "admissions.discharge",

    INVENTORY_ITEMS_VIEW: "inventory.items.view",
    INVENTORY_ITEMS_CREATE: "inventory.items.create",
    INVENTORY_STOCK_VIEW: "inventory.stock.view",
    INVENTORY_STOCK_CREATE: "inventory.stock.create",

    REPORTS_VIEW: "reports.view",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];