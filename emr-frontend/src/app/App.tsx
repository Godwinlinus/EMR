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

// navigation paths 
import { LAB_PATHS } from "@/features/laboratory/constants/labPaths";
import { PATIENT_PATHS } from "@/features/patients/constants/patientPaths";
import { PHARM_PATHS } from "@/features/pharmacy/constants/pharmPaths";

// Domain pages
// 1: patients
import CreatePatientPage from "@/features/patients/pages/CreatePatientPage";
import PatientDetailPage from "@/features/patients/pages/PatientDetailPage";
import PatientModule from "@/features/patients/pages/PatientsModulePage";
import PatientsListPage from "@/features/patients/pages/PatientListDashBoard";
// 2. admissions
import AppointmentsListPage from "@/features/appointments/pages/AppointmentDashBaord";
import AdmissionsListPage from "@/features/admissions/pages/AdmissionListDashboard";
// 3. users
import UserListPage from "@/features/users/pages/UsersDashboard";
import CreateUserDialogue from "@/features/users/pages/CreateUserDialogue";
import { USERS_PATHS } from "@/features/users/constants/userPaths";
import UsersModules from "@/features/users/pages/UsersModules";
// 4: encounter
import CreateEncounterPage from "@/features/encounters/components/CreateEcounterDialog";
import EncounterListPage from "@/features/encounters/pages/EncounterDashboard";
// 5: laboratory
import LaboratoryOrdersDashboard from "@/features/laboratory/pages/LabOrdersDashboard";
import LaboratoryModule from "@/features/laboratory/pages/LobaratoryModulePgae";
import LabOrderDetails from "@/features/laboratory/pages/LabOrderDetails";
// 6: Pharmacy
import PharmacyModule from "@/features/pharmacy/pages/PharmacyModulePgae";
import PrescriptionDashboard from "@/features/pharmacy/pages/PrescriptionsDashboard";
// 7. Billing
import { BILLING_PATHS } from "@/features/biling/constants/billingPaths";
import BillingModule from "@/features/biling/pages/BillingModule";
import InvoicesDashboard from "@/features/biling/pages/InvoiceDashboard";
// 8. Reports
import { REPORT_PATHS } from "@/features/reports/constants/reportPaths";
import ReportModules from "@/features/reports/pages/ReportModules";
// 9. Inventory
import { INVENTORY_PATHS } from "@/features/inventory/constants/inventoryPaths";
import InventoryModules from "@/features/inventory/pages/InvetoryModule";
// 10. Beds
import { BED_PATHS } from "@/features/admissions/constants/bedPaths";
import BedModules from "@/features/admissions/pages/BedModule";
// 11. Roles
import { ROLES_PATHS } from "@/features/roles/constants/rolesPath";
import RoleModules from "@/features/roles/pages/RoleModules";
// 12. Reports
import ReportOverview from "@/features/reports/pages/ReportOverview";
import PatientReport from "@/features/reports/pages/PatientReport";
import RevenueReport from "@/features/reports/pages/RevenueReport";
import AppointmentReport from "@/features/reports/pages/AppointmentReport";
import InventoryOverview from "@/features/inventory/pages/InventoryOverview";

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
                            { path: PATIENT_PATHS.patients, element: <PatientModule />, handle: { title: "Patient Modules" } },
                            { path: PATIENT_PATHS.details, element: <PatientDetailPage />, handle: { title: "Patient Details" } },
                            { path: PATIENT_PATHS.dashboard, element: <PatientsListPage />, handle: {titel: "Patients list"} },
                            {
                                element: <RequirePermission permissions={[PERMISSIONS.PATIENTS_CREATE]} />,
                                children: [
                                    { path: PATIENT_PATHS.create, element: <CreatePatientPage />, handle: { title: "Register Patient" } },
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
                            { path: USERS_PATHS.overview, element: <UsersModules />, handle: { title: "Users modules" } },
                            { path: USERS_PATHS.allUsers, element: <UserListPage />, handle: { title: "All users" } },
                            { 
                                element: <RequirePermission permissions={[PERMISSIONS.USERS_CREATE]} />,
                                children: [ 
                                        { path: "/users/new", element: <CreateUserDialogue />, handle: { title: "Create User" } }
                                    ]
                            },
                        ],
                    },

                    // permission-gated: laboratory orders
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.LAB_ORDERS_VIEW]} />,
                        children: [
                            { path: LAB_PATHS.laboratory, element: <LaboratoryModule />, handle: { title: "Lab modules" } },
                            { 
                                element: <RequirePermission permissions={[PERMISSIONS.LAB_ORDERS_VIEW]} />,
                                children: [ 
                                        { path: LAB_PATHS.orders, element: <LaboratoryOrdersDashboard />, handle: { title: "Lab Orders" } },
                                        { path: LAB_PATHS.labOrderDetails, element: <LabOrderDetails />, handle: { title: "Order detail"} },
                                    ]
                            },
                        ],
                    },

                    // permission-gated: pharmacy
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.PHARMACY_PRESCRIPTIONS_VIEW]} />,
                        children: [
                            { path: PHARM_PATHS.pharmacy, element: <PharmacyModule />, handle: { title: "Pharm modules" } },
                            { path: PHARM_PATHS.prescriptions, element: <PrescriptionDashboard />, handle: { title: "Prescriptions" } },
                        ]
                    },

                    // permission-gated: Billing
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.BILLING_INVOICE_VIEW]} />,
                        children: [
                            { path: BILLING_PATHS.billing, element: <BillingModule />, handle: { title: "Billing modules" } },
                            { path: BILLING_PATHS.invoices, element: <InvoicesDashboard />, handle: { titile: "Invoices"} },
                        ]
                    },

                    // permission-gated: reports
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.REPORTS_VIEW]} />,
                        children: [
                            { path: REPORT_PATHS.reports, element: <ReportModules />, handle: { title: "Report modules" } },
                            { path: REPORT_PATHS.overView, element: <ReportOverview />, handle: { title: "Report overview" } },
                            { path: REPORT_PATHS.patients, element: <PatientReport />, handle: { title: "Patient report" } },
                            { path: REPORT_PATHS.revenue, element: <RevenueReport />, handle: { title: "Revenue report" } },
                            { path: REPORT_PATHS.appointments, element: <AppointmentReport />, handle: { title: "Appointment report" } },
                        ]
                    },

                    // permission-gated: inventory
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.INVENTORY_ITEMS_VIEW]} />,
                        children: [
                            { path: INVENTORY_PATHS.inventory, element: <InventoryModules />, handle: { title: "Inventory modules" } },
                            { path: INVENTORY_PATHS.overview, element: <InventoryOverview />, handle: { title: "Inventory overview" } },
                        ]
                    },

                    // permission-gated: beds
                    {
                        // used permission related to the users since the backend doesn't support it now and only the admin supposed to manage both the users and the beds 
                        element: <RequirePermission permissions={[PERMISSIONS.USERS_VIEW]} />,
                        children: [
                            { path: BED_PATHS.bedModules, element: <BedModules />, handle: { title: "Bed modules" } },
                        ]
                    },

                    // permission-gated: roles
                    {
                        element: <RequirePermission permissions={[PERMISSIONS.ROLES_VIEW]} />,
                        children: [
                            { path: ROLES_PATHS.Modules, element: <RoleModules />, handle: { title: "Roles modules" } },
                        ]
                    }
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