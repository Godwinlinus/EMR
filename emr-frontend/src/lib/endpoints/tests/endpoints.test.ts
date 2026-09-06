import { describe, expect, it } from "vitest";
import { API_ENDPOINTS } from "../endpoints";

describe("API_ENDPOINTS", () => {
    it("exposes all endpoint groups", () => {
        expect(Object.keys(API_ENDPOINTS)).toEqual([
            "admissions",
            "allergies",
            "appointments",
            "auth",
            "billing",
            "clinicalNotes",
            "diagnoses",
            "encounters",
            "inventory",
            "laboratory",
            "medicalHistory",
            "patients",
            "pharmacy",
            "reports",
            "roles",
            "users",
            "vitals",
        ]);
    });

    it("contains the main collection endpoints", () => {
        expect(API_ENDPOINTS.admissions.admissions).toBe("/admissions");
        expect(API_ENDPOINTS.allergies.allergies).toBe("/allergies");
        expect(API_ENDPOINTS.appointments.appointments).toBe("/appointments");
        expect(API_ENDPOINTS.auth.login).toBe("/auth/login");
        expect(API_ENDPOINTS.billing.invoices).toBe("/invoices");
        expect(API_ENDPOINTS.patients.patients).toBe("/patients");
        expect(API_ENDPOINTS.pharmacy.prescriptions).toBe("/prescriptions");
        expect(API_ENDPOINTS.users.users).toBe("/users");
    });

    it("builds resource endpoints with numeric IDs", () => {
        expect(API_ENDPOINTS.admissions.admission(12)).toBe("/admissions/12");
        expect(API_ENDPOINTS.appointments.appointment(34)).toBe("/appointments/34");
        expect(API_ENDPOINTS.billing.invoice(56)).toBe("/invoices/56");
        expect(API_ENDPOINTS.clinicalNotes.clinicalNote(78)).toBe("/clinical-notes/78");
        expect(API_ENDPOINTS.encounters.encounter(90)).toBe("/encounters/90");
        expect(API_ENDPOINTS.inventory.inventoryItem(21)).toBe("/inventory-items/21");
        expect(API_ENDPOINTS.patients.patient(43)).toBe("/patients/43");
        expect(API_ENDPOINTS.pharmacy.prescription(65)).toBe("/prescriptions/65");
        expect(API_ENDPOINTS.users.user(87)).toBe("/users/87");
    });

    it("builds patient, provider, encounter, and order routes", () => {
        expect(API_ENDPOINTS.admissions.byPatient(1)).toBe("/patients/1/admissions");
        expect(API_ENDPOINTS.appointments.byProvider(2)).toBe("/providers/2/appointments");
        expect(API_ENDPOINTS.clinicalNotes.byEncounter(3)).toBe("/encounters/3/clinical-notes");
        expect(API_ENDPOINTS.diagnoses.byPatient(4)).toBe("/patients/4/diagnoses");
        expect(API_ENDPOINTS.laboratory.ordersByEncounter(5)).toBe("/encounters/5/lab-orders");
        expect(API_ENDPOINTS.laboratory.resultsByOrder(6)).toBe("/lab-orders/6/results");
        expect(API_ENDPOINTS.pharmacy.byEncounter(7)).toBe("/encounters/7/prescriptions");
        expect(API_ENDPOINTS.vitals.byPatient(8)).toBe("/patients/8/vitals");
    });

    it("builds action endpoints", () => {
        expect(API_ENDPOINTS.admissions.transfer(1)).toBe("/admissions/1/transfer");
        expect(API_ENDPOINTS.admissions.discharge(2)).toBe("/admissions/2/discharge");
        expect(API_ENDPOINTS.allergies.archive(3)).toBe("/allergies/3/archive");
        expect(API_ENDPOINTS.appointments.updateStatus(4)).toBe("/appointments/4/status");
        expect(API_ENDPOINTS.appointments.reschedule(5)).toBe("/appointments/5/reschedule");
        expect(API_ENDPOINTS.appointments.cancel(6)).toBe("/appointments/6/cancel");
        expect(API_ENDPOINTS.billing.cancelInvoice(7)).toBe("/invoices/7/cancel");
        expect(API_ENDPOINTS.pharmacy.dispense(8)).toBe("/prescriptions/8/dispense");
        expect(API_ENDPOINTS.pharmacy.cancel(9)).toBe("/prescriptions/9/cancel");
    });
});
