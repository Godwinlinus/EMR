export const PHARM_PATHS = {
    pharmacy: "/pharmacy",
    prescriptions: "/pharmacy/prescriptions",
    prescriptionDetails: "/pharmacy/prescriptions/:id",
} as const;

export const getPahtPrescriptionPath = (id: number | string) =>
    PHARM_PATHS.prescriptions + `/${id}`;