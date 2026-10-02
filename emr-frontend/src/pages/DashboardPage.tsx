import { Link } from "react-router-dom";

import { useEffect, useState } from "react";

import { useAuthStore } from "@/lib/auth/authStore";

import {
    Users,
    CalendarDays,
    Stethoscope,
    Bed,
    FlaskConical,
    Pill,
    Receipt,
    Package,
    ClipboardList,
    UserCog,
    ShieldCheck,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";

const modules = [
    { title: "Patients", category: "Clinical", path: "/patients", icon: Users, permissions: [PERMISSIONS.PATIENTS_VIEW] },
    { title: "Appointments", category: "Clinical", path: "/appointments", icon: CalendarDays, permissions: [PERMISSIONS.APPOINTMENTS_VIEW] },
    { title: "Encounters", category: "Clinical", path: "/encounters", icon: Stethoscope, permissions: [PERMISSIONS.ENCOUNTERS_VIEW] },
    { title: "Admissions", category: "Clinical", path: "/admissions", icon: Bed, permissions: [PERMISSIONS.ADMISSIONS_VIEW] },
    { title: "Laboratory", category: "Services", path: "/laboratory", icon: FlaskConical, permissions: [PERMISSIONS.LAB_RESULTS_VIEW] },
    { title: "Pharmacy", category: "Services", path: "/pharmacy", icon: Pill, permissions: [PERMISSIONS.PHARMACY_PRESCRIPTIONS_VIEW] },
    { title: "Billing", category: "Services", path: "/billing", icon: Receipt, permissions: [PERMISSIONS.BILLING_INVOICE_VIEW, PERMISSIONS.BILLING_PAYMENT_VIEW], mode: "any" as const },
    { title: "Inventory", category: "Services", path: "/inventory", icon: Package, permissions: [PERMISSIONS.INVENTORY_ITEMS_VIEW] },
    { title: "Reports", category: "Insights", path: "/reports", icon: ClipboardList, permissions: [PERMISSIONS.REPORTS_VIEW] },
    { title: "Users", category: "Administration", path: "/users", icon: UserCog, permissions: [PERMISSIONS.USERS_VIEW] },
    { title: "Roles", category: "Administration", path: "/roles", icon: ShieldCheck, permissions: [PERMISSIONS.ROLES_VIEW] },
];

export default function DashboardPage() {
    // useHasAccess can't be called inside .filter() — hooks must run
    // unconditionally, in the same order, every render. So every module's
    // access is checked up front, then used to filter afterward.
    const accessFlags = modules.map((m) =>
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useHasAccess({ permissions: m.permissions, mode: m.mode }),
    );
    const visibleModules = modules.filter((_, i) => accessFlags[i]);

    // fetching user
    const user = useAuthStore((state) => state.user);

    // setting time of the day 
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const hour = currentTime.getHours();

    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 17
            ? "Good afternoon"
            : "Good evening";

    const time = currentTime.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });


    return (
        <div className="w-full p-6 md:p-8">
            <div className="mb-8 flex items-start justify-between">
                {/* Greeting */}
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {greeting},{" "}
                        <span className="font-semibold leading-none">
                            {user?.username ?? "User"}
                        </span>
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Jump to a module.
                    </p>
                </div>

                {/* Digital clock */}
                <div className="text-right">
                    <p className="font-mono text-2xl font-semibold tracking-tight">
                        {time}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {currentTime.toLocaleDateString([], {
                            weekday: "long",
                            month: "short",
                            day: "numeric",
                        })}
                    </p>
                </div>
        </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visibleModules.map((module) => {
                    const Icon = module.icon;
                    return (
                        <Link key={module.title} to={module.path} className="group">
                            <Card className="h-full bg-muted rounded-xl border transition-all duration-200 hover:border-foreground/20 hover:shadow-sm">
                                <CardContent className="flex flex-col justify-center p-6">
                                    <div className="mb-4">
                                        <Icon
                                            className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground"
                                            strokeWidth={1.7}
                                        />
                                    </div>
                                    <h2 className="text-base font-semibold">{module.title}</h2>
                                </CardContent>
                            </Card>
                        </Link>
                    );
                })}
            </div>

            {visibleModules.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    No modules available for your account.
                </p>
            )}
        </div>
    );
}