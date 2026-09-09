import { useQuery } from "@tanstack/react-query";
import { allergiesAPI } from "../api/allergies.api";
import { allergiesKeys } from "./mutations";

export function useAllergiesByPatient( 
    patientId: number,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: allergiesKeys.byPatient(patientId),
        queryFn: () => allergiesAPI.listByPatient(patientId),
        enabled: options?.enabled ?? Boolean(patientId),
    })

}