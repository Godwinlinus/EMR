// import { describe, expect, it, vi, beforeEach } from "vitest";

// import { patientsApi } from "./patients.api";
// import { apiClient } from "@/lib/api/client";

// vi.mock("@/lib/api/client", () => ({
//     apiClient: {
//         get: vi.fn(),
//         post: vi.fn(),
//         put: vi.fn(),
//         patch: vi.fn(),
//     },
// }));

// describe("patientsApi", () => {
//     beforeEach(() => {
//         vi.clearAllMocks();
//     });

//     // it("lists patients with query parameters", async () => {
//     //     const response = {
//     //         data: [],
//     //         meta: {
//     //             page: 1,
//     //             limit: 25,
//     //             total: 0,
//     //             total_pages: 0,
//     //         },
//     //     };

//     //     vi.mocked(apiClient.get).mockResolvedValue(response);

//     //     const params = {
//     //         search: "John",
//     //         include_archived: false,
//     //         page: 1,
//     //         limit: 25,
//     //     };

//     //     const result = await patientsApi.list(params);

//     //     expect(apiClient.get).toHaveBeenCalledWith(
//     //         "/patients",
//     //         {
//     //             params,
//     //             includeMeta: true,
//     //         },
//     //     );

//     //     expect(result).toEqual(response);
//     // });

//     // it("gets a patient by id", async () => {
//     //     const patient = {
//     //         id: 123,
//     //         patient_number: "PT-00123",
//     //         first_name: "John",
//     //         middle_name: null,
//     //         last_name: "Doe",
//     //     } as PatientResponse;

//     //     vi.mocked(apiClient.get).mockResolvedValue(patient);

//     //     const result = await patientsApi.get(123);

//     //     expect(apiClient.get).toHaveBeenCalledWith(
//     //         "/patients/123",
//     //     );

//     //     expect(result).toEqual(patient);
//     // });

//     // it("gets a patient by id", async () => {
//     //     const patient = {
//     //         id: 123,
//     //         patient_number: "PT-00123",
//     //         first_name: "John",
//     //         middle_name: null,
//     //         last_name: "Doe",
//     //     } as PatientResponse;

//     //     vi.mocked(apiClient.get).mockResolvedValue(patient);

//     //     const result = await patientsApi.get(123);

//     //     expect(apiClient.get).toHaveBeenCalledWith(
//     //         "/patients/123",
//     //     );

//     //     expect(result).toEqual(patient);
//     // });

//     // it("updates a patient", async () => {
//     //     const data: UpdatePatientInput = {
//     //         phone: "08012345678",
//     //         occupation: "Doctor",
//     //     };

//     //     const patient = {
//     //         id: 123,
//     //         patient_number: "PT-00123",
//     //         first_name: "John",
//     //         last_name: "Doe",
//     //     } as PatientResponse;

//     //     vi.mocked(apiClient.put).mockResolvedValue(patient);

//     //     const result = await patientsApi.update(123, data);

//     //     expect(apiClient.put).toHaveBeenCalledWith(
//     //         "/patients/123",
//     //         data,
//     //     );

//     //     expect(result).toEqual(patient);
//     // });


// });