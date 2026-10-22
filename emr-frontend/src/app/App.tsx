import { Navigate, createBrowserRouter, RouterProvider } from "react-router-dom";

import { PERMISSIONS } from "@/constants/permissions";

import { RequireAuth } from "@/components/routes/RequireAuth";
import { RequirePermission } from "@/components/routes/RequirePermission";

import AppLayout from "@/layouts/AppLayout";
import AuthLayout from "@/layouts/AuthLayout";

import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import UnauthorizedPage from "@/pages/UnauthorizedPage";
import NotFoundPage from "@/pages/NotFoundPage";

// Domain pages
import PatientsListPage from "@/features/patients/pages/PatientsListPage";
import CreatePatientPage from "@/features/patients/pages/CreatePatientPage";
import PatientDetailPage from "@/features/patients/pages/PatientDetailPage";
import AppointmentsListPage from "@/features/appointments/pages/AppointmentsListPage";
import UserListPage from "@/features/users/pages/UsersListPage";
import CreateUserDialogue from "@/features/users/pages/CreateUserDialogue";
import CreateEncounterPage from "@/features/encounters/pages/CreateEcounter";
// import BillingPage from "@/features/billing/pages/BillingPage";
import AdmissionsListPage from "@/features/admissions/pages/AdmissionsListPage";
import EncounterListPage from "@/features/encounters/pages/EncounterListPage";

const router = createBrowserRouter([
    // --- Public routes ---
    {
        element: <AuthLayout />,
        children: [{ path: "/login", element: <LoginPage /> }],
    },

    // --- Authenticated routes ---
    {
        element: <RequireAuth />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    // Any authenticated user, no specific permission needed
                    { index: true, element: <Navigate to="/dashboard" replace /> },
                    { path: "/dashboard", element: <DashboardPage />, handle: { title: "Dashboard" }  },
                    { path: "/unauthorized", element: <UnauthorizedPage />, handle: { title: "Unauthorized" } },

                    // Permission-gated: patients
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.PATIENTS_VIEW]} />,
                        children: [
                            { path: "/patients", element: <PatientsListPage />, handle: { title: "Patients" } },
                            { path: "/patients/:id", element: <PatientDetailPage />, handle: { title: "Patient Details" } },
                            {
                                element: <RequirePermission permissions={[PERMISSIONS.PATIENTS_CREATE]} />,
                                children: [
                                    { path: "/patients/new", element: <CreatePatientPage />, handle: { title: "Register Patient" } },
                                ],
                            },
                        ],
                    },

                    // Permission-gated: admissions
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.ADMISSIONS_VIEW]} />,
                        children: [
                            { path: "/admissions", element: <AdmissionsListPage />, handle: { title: "Admissions" } },
                        ],
                    },

                    // Permission-gated: encounters
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.ENCOUNTERS_VIEW]} />,
                        children: [
                            { path: "/encounters", element: <EncounterListPage />, handle: { title: "Encounters" } },
                            {
                                element: <RequirePermission permissions={[PERMISSIONS.ENCOUNTERS_CREATE]} />,
                                children: [
                                    { path: "/encounters/new", element: <CreateEncounterPage />, handle: { title: "Create encounter"} },
                                ]
                            }
                        ],
                    },

                    // permission-gated: appointments
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.APPOINTMENTS_VIEW]} />,
                        children: [
                            { path: "/appointments", element: <AppointmentsListPage />, handle: { title: "Appointments" } },
                        ],
                    },

                    // Permission-gated: billing — ANY of either view permission
                    {
                        element: (
                            <RequirePermission
                                permissions={[PERMISSIONS.BILLING_INVOICE_VIEW, PERMISSIONS.BILLING_PAYMENT_VIEW]}
                                mode="any"
                            />
                        ),
                        children: [
                            // { path: "/billing", element: <BillingPage />, handle: { title: "Billing" } },
                        ],
                    },

                    // permission-gated: users
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.USERS_VIEW]} />,
                        children: [
                            { path: "/users", element: <UserListPage />, handle: { title: "Users" } },
                            { 
                                element: <RequirePermission permissions={[PERMISSIONS.USERS_CREATE]} />,
                                children: [ 
                                        { path: "/users/new", element: <CreateUserDialogue />, handle: { title: "Create User" } }
                                    ]
                            },
                        ],
                    },
                ],
            },
        ],
    },

    // --- Fallback ---
    { path: "*", element: <NotFoundPage /> },
]);

export default function App() {
    return <RouterProvider router={router} />;
}