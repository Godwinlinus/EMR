interface PatientName {
    first_name: string;
    middle_name?: string | null;
    last_name: string;
}

/**
 * Generate a patient's full name.
 */
export function getPatientFullName(patient: PatientName): string {
    return [
        patient.first_name,
        patient.middle_name,
        patient.last_name,
    ]
        .filter((part) => part?.trim())
        .join(" ");
}

/**
 * Generate patient initials.
 */
export function getPatientInitials(patient: PatientName ): string {
    return [
        patient.first_name,
        patient.last_name,
    ]
        .filter((part) => part?.trim())
        .map((part) => part.trim()[0])
        .join("")
        .toUpperCase();
}