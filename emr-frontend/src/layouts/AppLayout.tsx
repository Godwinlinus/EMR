import { NavLink, Outlet, useMatches } from "react-router-dom";

import { useHasAccess } from "@/hooks/useHasAccess";
import { useLogout } from "@/features/auth/hooks/mutations";
import { useAuthStore } from "@/lib/auth/authStore";
import { PERMISSIONS } from "@/constants/permissions";

import {
    LayoutDashboard,
    ContactRound,
    CalendarDays,
    Receipt,
    Ambulance,
    Stethoscope,
    BedDouble,
    Pill,
    TestTubeDiagonal,
    Boxes,
    UsersRound,
    UserCog,
    ShieldCheck,
    Bed,
    PackageCheck,
    ChartNoAxesCombined,
    Activity,
    ChevronRight,
    LoaderCircle,
    LogOut,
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
import { BED_PATHS } from "@/features/admissions/constants/bedPaths";
import { ROLES_PATHS } from "@/features/roles/constants/rolesPath";
import { USERS_PATHS } from "@/features/users/constants/userPaths";
import { PHARM_PATHS } from "@/features/pharmacy/constants/pharmPaths";
import { LAB_PATHS } from "@/features/laboratory/constants/labPaths";
import { INVENTORY_PATHS } from "@/features/inventory/constants/inventoryPaths";

type NavigationItem = {
    title: string;
    url: string;
    icon: React.ElementType;
    visible: boolean;
};

type NavigationGroup = {
    label: string;
    items: NavigationItem[];
};

function getInitials(username: string) {
    return username
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
}

export default function AppLayout() {
    // Notifications
    useNotificationSocket();

    // RBAC
    const canViewUsers = useHasAccess({
        permissions: [PERMISSIONS.USERS_VIEW],
    });

    const canViewPatients = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_VIEW],
    });

    const canViewAdmissions = useHasAccess({
        permissions: [PERMISSIONS.ADMISSIONS_VIEW],
    });

    const canViewAppointments = useHasAccess({
        permissions: [PERMISSIONS.APPOINTMENTS_VIEW],
    });

    const canViewPharmacy = useHasAccess({
        permissions: [PERMISSIONS.PHARMACY_PRESCRIPTIONS_VIEW],
    });

    const canViewLaboratory = useHasAccess({
        permissions: [PERMISSIONS.LAB_RESULTS_VIEW],
    });

    const canViewBilling = useHasAccess({
        permissions: [
            PERMISSIONS.BILLING_INVOICE_VIEW,
            PERMISSIONS.BILLING_PAYMENT_VIEW,
        ],
        mode: "any",
    });

    const canViewRoles = useHasAccess({
        permissions: [PERMISSIONS.ROLES_VIEW],
    });

    const canViewInventory = useHasAccess({
        permissions: [PERMISSIONS.INVENTORY_ITEMS_VIEW],
    });

    const canViewReports = useHasAccess({
        permissions: [PERMISSIONS.REPORTS_VIEW],
    });

    const canViewEncounters = useHasAccess({
        permissions: [PERMISSIONS.ENCOUNTERS_VIEW],
    });

    // Authentication
    const logoutMutation = useLogout();
    const user = useAuthStore((state) => state.user);

    // Current route title from route handles
    const matches = useMatches();

    const currentTitle = matches
        .filter(
            (match) =>
                match.handle &&
                typeof match.handle === "object" &&
                "title" in match.handle,
        )
        .at(-1)?.handle as { title: string } | undefined;

    const pageTitle = currentTitle?.title ?? "Dashboard";

    const navigationGroups: NavigationGroup[] = [
        {
            label: "Workspace",
            items: [
                {
                    title: "Dashboard",
                    url: "/dashboard",
                    icon: LayoutDashboard,
                    visible: true,
                },
            ],
        },
        {
            label: "Reception",
            items: [
                {
                    title: "Patients",
                    url: "/patients",
                    icon: ContactRound,
                    visible: canViewPatients,
                },
                {
                    title: "Appointments",
                    url: "/appointments",
                    icon: CalendarDays,
                    visible: canViewAppointments,
                },
                {
                    title: "Billing",
                    url: "/billing",
                    icon: Receipt,
                    visible: canViewBilling,
                },
            ],
        },
        {
            label: "Emergency services",
            items: [
                {
                    title: "A&E",
                    url: "/encounters",
                    icon: Ambulance,
                    visible: canViewEncounters,
                },
            ],
        },
        {
            label: "Clinic",
            items: [
                {
                    title: "OPD",
                    url: "/appointments",
                    icon: Stethoscope,
                    visible: canViewAppointments,
                },
            ],
        },
        {
            label: "Wards",
            items: [
                {
                    title: "General ward",
                    url: "/admissions",
                    icon: BedDouble,
                    visible: canViewAdmissions,
                },
            ],
        },
        {
            label: "Hospital services",
            items: [
                {
                    title: "Pharmacy",
                    url: PHARM_PATHS.pharmacy,
                    icon: Pill,
                    visible: canViewPharmacy,
                },
                {
                    title: "Laboratory",
                    url: LAB_PATHS.laboratory,
                    icon: TestTubeDiagonal,
                    visible: canViewLaboratory,
                },
                {
                    title: "Inventory",
                    url: INVENTORY_PATHS.inventory,
                    icon: Boxes,
                    visible: canViewInventory,
                },
            ],
        },
        {
            label: "Administration",
            items: [
                {
                    title: "Manage Patients",
                    url: "/patients",
                    icon: UsersRound,
                    visible: canViewPatients,
                },
                {
                    title: "Manage Users",
                    url: USERS_PATHS.overview,
                    icon: UserCog,
                    visible: canViewUsers,
                },
                {
                    title: "Roles & permissions",
                    url: ROLES_PATHS.Modules,
                    icon: ShieldCheck,
                    visible: canViewRoles,
                },
                {
                    title: "Manage Beds & Wards",
                    url: BED_PATHS.bedModules,
                    icon: Bed,
                    visible: canViewRoles,
                },
                {
                    title: "Manage Inventory",
                    url: "/inventory",
                    icon: PackageCheck,
                    visible: canViewInventory,
                },
                {
                    title: "Reports",
                    url: "/reports",
                    icon: ChartNoAxesCombined,
                    visible: canViewReports,
                },
            ],
        },
    ];

    return (
        <SidebarProvider>
            <Sidebar
                variant="sidebar"
            >
                {/* Brand */}
                <SidebarHeader className="px-4 py-5">
                    <div className="flex items-center gap-3 px-1">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl shadow-lg shadow-emerald-950/20">
                            <Activity size={23} strokeWidth={2.5} />
                        </div>
                    </div>
                </SidebarHeader>

                {/* Navigation */}
                <SidebarContent className="px-3 py-4">
                    {navigationGroups.map((group) => {
                        const visibleItems = group.items.filter(
                            (item) => item.visible,
                        );

                        if (visibleItems.length === 0) return null;

                        return (
                            <SidebarGroup key={group.label} className="mb-2 p-0">
                                <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em]">
                                    {group.label}
                                </SidebarGroupLabel>

                                <SidebarMenu className="gap-1">
                                    {visibleItems.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <SidebarMenuItem key={item.url}>
                                                <NavLink
                                                    to={item.url}
                                                    end={item.url === "/dashboard"}
                                                    className="block"
                                                >
                                                    {({ isActive }) => (
                                                        <SidebarMenuButton
                                                            isActive={isActive}
                                                            tooltip={item.title}
                                                            className={[
                                                                "h-10 rounded-xl px-3 transition-all duration-200",
                                                            ].join(" ")}
                                                        >
                                                            <Icon
                                                                size={18}
                                                                strokeWidth={
                                                                    isActive ? 2.3 : 1.8
                                                                }
                                                            />
                                                            <span className="truncate">
                                                                {item.title}
                                                            </span>

                                                            {isActive && (
                                                                <ChevronRight
                                                                    size={15}
                                                                    className="ml-auto"
                                                                />
                                                            )}
                                                        </SidebarMenuButton>
                                                    )}
                                                </NavLink>
                                            </SidebarMenuItem>
                                        );
                                    })}
                                </SidebarMenu>
                            </SidebarGroup>
                        );
                    })}
                </SidebarContent>

                {/* Sidebar footer */}
                <SidebarFooter className="p-3">

                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                disabled={logoutMutation.isPending}
                                onClick={() => logoutMutation.mutate()}
                                className="h-10 rounded-xl px-3 transition-colors bg-red-500/40 text-red-600 hover:bg-red-500/60 text-red-800"
                            >
                                {logoutMutation.isPending ? (
                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <LogOut size={18} />
                                )}

                                <span>
                                    {logoutMutation.isPending
                                        ? "Signing out..."
                                        : "Sign out"}
                                </span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>

            {/* Main application */}
            <SidebarInset className="min-w-0 bg-slate-50">
                {/* Sticky application header */}
                <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 px-4 backdrop-blur-md sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <SidebarTrigger className="shrink-0 rounded-lg" />

                        <div className="h-6 w-px shrink-0 bg-slate-200" />

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                                {pageTitle}
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-4">

                        <div className="flex items-center justify-center">
                            <NotificationBell />
                        </div>

                        {user && (
                            <div className="flex min-w-0 items-center gap-2 border-l border-slate-200 pl-3 sm:pl-4">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white ring-2 ring-slate-100">
                                    {getInitials(user.username) || "U"}
                                </div>

                                <span className="hidden max-w-32 truncate text-sm font-medium text-slate-700 md:block">
                                    {user.username}
                                </span>
                            </div>
                        )}
                    </div>
                </header>

                {/* Route content */}
                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="mx-auto w-full max-w-[1800px]">
                        <Outlet />
                    </div>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}