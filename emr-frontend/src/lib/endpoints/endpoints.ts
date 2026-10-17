export const API_ENDPOINTS = {
    admissions: {
    beds: "/beds",

    admissions: "/admissions",

        admission: (id: number) =>
            `/admissions/${id}`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/admissions`,
        transfer: (id: number) =>
            `/admissions/${id}/transfer`,
        discharge: (id: number) =>
            `/admissions/${id}/discharge`,
    },

    allergies: {
        allergies: "/allergies",

        byPatient: (patientId: number) =>
            `/patients/${patientId}/allergies`,
        archive: (id: number) =>
            `/allergies/${id}/archive`,
    },

    appointments: {
        appointments: "/appointments",

        appointment: (id: number) =>
            `/appointments/${id}`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/appointments`,
        byProvider: (providerId: number) =>
            `/providers/${providerId}/appointments`,
        updateStatus: (id: number) =>
            `/appointments/${id}/status`,
        reschedule: (id: number) =>
            `/appointments/${id}/reschedule`,
        cancel: (id: number) =>
            `/appointments/${id}/cancel`,
    },

    auth: {
        login: "/auth/login",
        refresh: "/auth/refresh",
        logout: "/auth/logout",
    },

    billing: {
        invoices: "/invoices",
        payments: "/payments",

        invoice: (id: number) =>
            `/invoices/${id}`,
        invoicesByPatient: (patientId: number) =>
            `/patients/${patientId}/invoices`,
        paymentsByPatient: (patientId: number) =>
            `/patients/${patientId}/payments`,
        invoiceItems: (invoiceId: number) =>
            `/invoices/${invoiceId}/items`,
        invoicePayments: (invoiceId: number) =>
            `/invoices/${invoiceId}/payments`,
        cancelInvoice: (id: number) =>
            `/invoices/${id}/cancel`,
    },

    clinicalNotes: {
        clinicalNotes: "/clinical-notes",

        clinicalNote: (id: number) =>
            `/clinical-notes/${id}`,
        byEncounter: (encounterId: number) =>
            `/encounters/${encounterId}/clinical-notes`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/clinical-notes`,
    },

    diagnoses: {
        diagnoses: "/diagnoses",

        byEncounter: (encounterId: number) =>
            `/encounters/${encounterId}/diagnoses`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/diagnoses`,
    },

    encounters: {
        encounters: "/encounters",

        encounter: (id: number) =>
            `/encounters/${id}`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/encounters`,
    },

    inventory: {
        inventoryItems: "/inventory-items",
        
        inventoryItem: (id: number) =>
            `/inventory-items/${id}`,
        itemMovements: (id: number) =>
            `/inventory-items/${id}/movements`,
        stockMovements: "/stock-movements",
    },

    laboratory: {
        labOrders: "/lab-orders",
        labResults: "/lab-results",

        ordersByPatient: (patientId: number) =>
            `/patients/${patientId}/lab-orders`,
        ordersByEncounter: (encounterId: number) =>
            `/encounters/${encounterId}/lab-orders`,
        resultsByPatient: (patientId: number) =>
            `/patients/${patientId}/lab-results`,
        labOrder: (id: number) =>
            `/lab-orders/${id}`,
        updateOrderStatus: (id: number) =>
            `/lab-orders/${id}/status`,
        resultsByOrder: (orderId: number) =>
            `/lab-orders/${orderId}/results`,
    },

    medicalHistory: {
        medicalHistory: "/medical-history",

        byPatient: (patientId: number) =>
            `/patients/${patientId}/medical-history`,
        updateStatus: (id: number) =>
            `/medical-history/${id}/status`,
    },

    patients: {
        patients: "/patients",

        patient: (id: number) =>
            `/patients/${id}`,
        archive: (id: number) =>
            `/patients/${id}/archive`,
    },

    pharmacy: {
        prescriptions: "/prescriptions",

        prescription: (id: number) =>
            `/prescriptions/${id}`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/prescriptions`,
        byEncounter: (encounterId: number) =>
            `/encounters/${encounterId}/prescriptions`,
        dispense: (id: number) =>
            `/prescriptions/${id}/dispense`,
        cancel: (id: number) =>
            `/prescriptions/${id}/cancel`,
    },

    reports: {
        patientsSummary: "/reports/patients-summary",
        appointmentsSummary: "/reports/appointments-summary",
        revenueSummary: "/reports/revenue-summary",
    },

    roles: {
        roles: "/roles",
        permissions: "/permissions",
    },

    users: {
        users: "/users",

        user: (id: number) =>
            `/users/${id}`,
        updateStatus: (id: number) =>
            `/users/${id}/status`,
    },

    vitals: {
        vitals: "/vitals",

        byEncounter: (encounterId: number) =>
            `/encounters/${encounterId}/vitals`,
        byPatient: (patientId: number) =>
            `/patients/${patientId}/vitals`,
    },

    notification: {
        notifications: "/notifications",

        markAllRead: "notifications/read-all",
        markRead: (id: number) =>
            `/notifications/${id}/read`,
    }
};