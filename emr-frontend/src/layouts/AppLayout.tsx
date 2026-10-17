import { Outlet, NavLink, useMatches } from "react-router-dom";

import { useHasAccess } from "@/hooks/useHasAccess";
import { useLogout } from "../features/auth/hooks/mutations";
import { useAuthStore } from "@/lib/auth/authStore";

import { PERMISSIONS } from "../constants/permissions";

import {
    LayoutDashboard,
    UsersRound,
    UserRound,
    Bed,
    Pill,
    FlaskConical,
    Receipt,
    CalendarDays,
    ShieldCheck,
    Package,
    BarChart3,
    LogOut,
    Stethoscope,
} from "lucide-react";

import {
    SidebarProvider,
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarTrigger,
    SidebarInset,
} from "@/components/ui/sidebar";
import NotificationBell from "@/features/notifcations/components/NotificationBell";
import useNotificationSocket from "@/features/notifcations/hooks/useNotificationSocket";

export default function AppLayout() {

    // websocket
    useNotificationSocket();
    
    // RBAC
    const canViewUsers = useHasAccess({ permissions: [PERMISSIONS.USERS_VIEW] });
    const canViewPatients = useHasAccess({ permissions: [PERMISSIONS.PATIENTS_VIEW] });
    const canViewAdmissions = useHasAccess({ permissions: [PERMISSIONS.ADMISSIONS_VIEW] });
    const canViewAppointments = useHasAccess({ permissions: [PERMISSIONS.APPOINTMENTS_VIEW] });
    const canViewPharmacy = useHasAccess({ permissions: [PERMISSIONS.PHARMACY_PRESCRIPTIONS_VIEW] });
    const canViewLaboratory = useHasAccess({ permissions: [PERMISSIONS.LAB_RESULTS_VIEW] });
    const canViewBilling = useHasAccess({
        permissions: [PERMISSIONS.BILLING_INVOICE_VIEW, PERMISSIONS.BILLING_PAYMENT_VIEW],
        mode: "any",
    });
    const canViewRoles = useHasAccess({ permissions: [PERMISSIONS.ROLES_VIEW] });
    const canViewInventory = useHasAccess({ permissions: [PERMISSIONS.INVENTORY_ITEMS_VIEW] });
    const canViewReports = useHasAccess({ permissions: [PERMISSIONS.REPORTS_VIEW] });
    const canViewEncounters = useHasAccess({ permissions: [PERMISSIONS.ENCOUNTERS_VIEW]});

    const hasClinicalAccess = canViewPatients || canViewAppointments || canViewAdmissions || canViewEncounters;
    const hasServicesAccess = canViewPharmacy || canViewLaboratory || canViewBilling || canViewInventory;
    const hasAdminAccess = canViewUsers || canViewRoles;
    // Insights only has one item, so canViewReports alone already covers it

    // logout
    const logoutMutation = useLogout();

    // fetching the user name 
    const user = useAuthStore((state) => state.user);


    const matches = useMatches();
    const currentTitle = matches
        .filter((m) => m.handle && typeof m.handle === "object" && "title" in m.handle)
        .at(-1)?.handle as { title: string } | undefined;

    return (
        <SidebarProvider>
            <Sidebar>
                {/* Logo / hospital name */}
                <SidebarHeader>
                    <div className="px-2 py-2">
                        <span className="font-semibold tracking-wide">
                        EMR
                        </span>
                    </div>
                </SidebarHeader>

                {/* Navigation */}
                <SidebarContent>

                    {/* Overview */}
                    <SidebarGroup>
                        <SidebarGroupLabel className="font-bold">Overview</SidebarGroupLabel>

                        <SidebarMenu>

                            {/* dashboard */}
                            <SidebarMenuItem>
                                <NavLink to="/dashboard">
                                    {({ isActive }) => (
                                        <SidebarMenuButton isActive={isActive}>
                                            <LayoutDashboard />
                                            <span>Dashboard</span>
                                        </SidebarMenuButton>
                                    )}
                                </NavLink>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>

                    {/* Clinicals: patients, admissions, appointments, encounters */}
                    {hasClinicalAccess && (
                        <SidebarGroup>
                            <SidebarGroupLabel className="font-bold">Clinical</SidebarGroupLabel>

                            <SidebarMenu>

                                {/* Patients */}
                                {canViewPatients && (
                                    <SidebarMenuItem>
                                        <NavLink to="/patients">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <UserRound />
                                                    <span>Patients</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                                {/* Appointments */}
                                {canViewAppointments && (
                                    <SidebarMenuItem>
                                        {/* Appointments */}
                                        <NavLink to="/appointments">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <CalendarDays />
                                                    <span>Appointments</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}
                                
                                {/* Admissions */}
                                {canViewAdmissions && (
                                    <SidebarMenuItem> 
                                        <NavLink to="/admissions">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <Bed />
                                                    <span>Admissions</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                                {/* encounters */}
                                {canViewEncounters && (
                                    <SidebarMenuItem> 
                                        <NavLink to="/encounters">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <Stethoscope />
                                                    <span>Encounters</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                            </SidebarMenu>
                        </SidebarGroup>
                    )}

                    {/* Services: billings, laboratory, pharmacy, inventory */}
                    {hasServicesAccess && (
                        <SidebarGroup>
                            <SidebarGroupLabel className="font-bold">Services</SidebarGroupLabel>

                            <SidebarMenu>

                                {/* Pharmacy */}
                                {canViewPharmacy && (
                                    <SidebarMenuItem>
                                        <NavLink to="/pharmacy">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <Pill />
                                                    <span>Pharmacy</span>
                                                </SidebarMenuButton>
                                            )}    
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                                {/* Laboratory */}
                                {canViewLaboratory && (
                                    <SidebarMenuItem>
                                        <NavLink to="/laboratory">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <FlaskConical />
                                                    <span>Laboratory</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                                {/* Billing */}
                                {canViewBilling && (
                                    <SidebarMenuItem>
                                        <NavLink to="/billing">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <Receipt />
                                                    <span>Billing</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                                {/* inventory */}
                                {canViewInventory && (
                                    <SidebarMenuItem>
                                        <NavLink to="/inventory">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <Package />
                                                    <span>Inventory</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>  
                                )}
                                
                            </SidebarMenu>   
                        </SidebarGroup>
                    )}

                    {/* Insights: reports */}
                    {canViewReports && (
                        <SidebarGroup>
                            <SidebarGroupLabel className="font-bold">Insights</SidebarGroupLabel>

                            <SidebarMenu>

                                {/* reports */}
                                    <SidebarMenuItem>
                                        <NavLink to="/reports"> 
                                            {({ isActive }) => (     
                                                <SidebarMenuButton isActive={isActive}>
                                                    <BarChart3 />
                                                    <span>Reports</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroup>
                    )}

                    {/* Administration: users, roles */}
                    {hasAdminAccess && (
                        <SidebarGroup>
                            <SidebarGroupLabel className="font-bold">Administration</SidebarGroupLabel>
                            
                            <SidebarMenu>

                                {/* users */}
                                {canViewUsers && (
                                    <SidebarMenuItem>
                                        <NavLink to="/users">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <UsersRound />
                                                    <span>Users</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                                {/* roles */}
                                {canViewRoles && (
                                    <SidebarMenuItem>
                                        <NavLink to="/roles">
                                            {({ isActive }) => (
                                                <SidebarMenuButton isActive={isActive}>
                                                    <ShieldCheck />
                                                    <span>Roles</span>
                                                </SidebarMenuButton>
                                            )}
                                        </NavLink>
                                    </SidebarMenuItem>
                                )}

                            </SidebarMenu>
                        </SidebarGroup>
                    )}
                </SidebarContent>

                {/* Bottom */}
                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton onClick ={() => logoutMutation.mutate()}>
                                <LogOut />
                                <span>Logout</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>

            </Sidebar>
            <SidebarInset className="flex flex-1 flex-col">
                <header className="sticky top-0 z-50 flex items-center justify-between p-4 bg-background">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger />
                        <span className="font-semibold tracking-wide">
                            {currentTitle?.title ?? "EMR"}
                        </span>
                    </div>

                    
                    <div className="flex min-w-0 items-center justify-end gap-4">

                        <NotificationBell />

                        {user && (
                            <div className="flex shrink-0 items-center gap-2">
                                <div className="flex size-9 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold text-foreground">
                                    {user.username.charAt(0).toUpperCase()}
                                </div>

                                <span className="max-w-36 truncate text-sm font-medium">
                                    {user.username}
                                </span>
                            </div>
                        )}
                    </div>
                </header>

                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}