import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
    Activity,
    CalendarDays,
    Clock3,
    Search,
    ShieldCheck,
    Stethoscope,
    ArrowUpRight,
    CalendarPlus,
    UserRoundPlus,
    ClipboardList,
    ClipboardPlus,
} from "lucide-react";

import { CalendarWithPresets } from "@/components/share/Calendar";
import { useAuthStore } from "@/lib/auth/authStore";
import PatientSearchInput from "@/components/share/ResourceSearchInput";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { useUser } from "@/features/users";

type QuickItem = {
    title: string;
    description: string;
    url: string;
    icon: React.ElementType;
    visible: boolean;
};

type QuickTask = {
    label: string;
    items: QuickItem[];
};

function DashboardCard({
    title,
    description,
    icon: Icon,
    children,
    className = "",
}: {
    title?: string;
    description?: string;
    icon?: React.ElementType;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section
            className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 ${className}`}
        >
            {title && (
                <div className="mb-5 flex items-start gap-3">
                    {Icon && (
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                            <Icon size={19} />
                        </div>
                    )}

                    <div className="min-w-0">
                        <h2 className="font-semibold text-slate-900">
                            {title}
                        </h2>

                        {description && (
                            <p className="mt-1 text-sm text-slate-500">
                                {description}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {children}
        </section>
    );
}

function formatLastLogin(value?: string | null) {
    if (!value) return "No previous login recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Login information unavailable";
    }

    return date.toLocaleString([], {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);
    const { data: profile, isLoading: isProfileLoading } = useUser(
        user?.id ?? 0,
    );

    const navigate = useNavigate();

    const canViewPatients = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_VIEW],
    });

    const canCreatePatients = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_CREATE],
    });

    const canViewAppointments = useHasAccess({
        permissions: [PERMISSIONS.APPOINTMENTS_VIEW],
    });

    const canCreateEncounter = useHasAccess({
        permissions: [PERMISSIONS.ENCOUNTERS_CREATE]
    })
    
    const canUpdateEncounter = useHasAccess({
        permissions: [PERMISSIONS.ENCOUNTERS_UPDATE]
    })

    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const intervalId = window.setInterval(() => {
            setNow(new Date());
        }, 1000);

        return () => window.clearInterval(intervalId);
    }, []);

    const fullName =
        profile?.full_name?.trim() || user?.username || "User";

    const firstName = fullName.split(/\s+/)[0];

    const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    const dateLabel = now.toLocaleDateString([], {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const lastLogin = formatLastLogin(profile?.last_login_at);

    const quickTasks: QuickTask[] = [
        {
            label: "Appointments",
            items: [
                {
                    title: "Appointments",
                    description: "View and manage appointments",
                    url: "/appointments",
                    icon: CalendarPlus,
                    visible: canViewAppointments,
                },
            ],
        },
        {
            label: "Patient registration",
            items: [
                {
                    title: "Register patient",
                    description: "Create a new patient record",
                    url: "/patients/new",
                    icon: UserRoundPlus,
                    visible: canCreatePatients,
                },
            ],
        },
        {
            label: "awaiting review",
            items: [
                {
                    title: "Awaiting review",
                    description: "awaiting review",
                    url: "/encounters",
                    icon: ClipboardList,
                    visible: canUpdateEncounter,
                },
            ],
        },
        {
            label: "New encounter",
            items: [
                {
                    title: "New encounter",
                    description: "New Encounter",
                    url: "/encounters/new",
                    icon: ClipboardPlus,
                    visible: canCreateEncounter,
                },
            ],
        },
    ];

    return (
        <main className="min-h-full w-full bg-slate-50/80 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1600px] space-y-6">
                {/* Welcome section */}
                <section className="relative isolate overflow-hidden rounded-3xl bg-foreground px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10">
                    <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-white/[0.04] blur-3xl" />

                    <div className="relative flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
                        <div className="min-w-0">

                            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                                Welcome back, {firstName}
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                                Your workspace is ready.
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-300">
                                <span className="inline-flex items-center gap-2">
                                    <CalendarDays
                                        size={16}
                                        className="text-white"
                                    />
                                    {dateLabel}
                                </span>

                                <span className="inline-flex items-center gap-2">
                                    <ShieldCheck
                                        size={16}
                                        className="text-white"
                                    />
                                    Secure workspace
                                </span>
                            </div>
                        </div>

                        <div className="w-full rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm xl:max-w-xs">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <Clock3 size={16} />
                                Current local time
                            </div>

                            <p className="mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                                {time}
                            </p>

                            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                                <Activity size={14} />
                                Live local clock
                            </div>
                        </div>
                    </div>
                </section>

                {/* Quick access */}
                <section>
                    <div className="mb-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            Quick access
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Jump straight into your daily workflow.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {quickTasks.flatMap((group) =>
                            group.items
                                .filter((item) => item.visible)
                                .map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <NavLink
                                            key={item.url}
                                            to={item.url}
                                            className="group flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                        >
                                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-100">
                                                <Icon size={22} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-slate-900">
                                                    {item.title}
                                                </p>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    {item.description}
                                                </p>
                                            </div>

                                            <ArrowUpRight
                                                size={18}
                                                className="shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-700"
                                            />
                                        </NavLink>
                                    );
                                }),
                        )}
                    </div>
                </section>

                {/* Main dashboard */}
                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
                    <div className="min-w-0 space-y-6 xl:col-span-2">
                        {/* Patient search */}
                        {canViewPatients && (
                            <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start">
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                    <Search size={22} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h2 className="mb-1 font-semibold text-slate-900">
                                        Find a patient
                                    </h2>

                                    <p className="mb-3 text-sm text-slate-500">
                                        Search existing patient records by the
                                        available search fields.
                                    </p>

                                    <PatientSearchInput
                                        className="w-full"
                                        onSelect={(patient) =>
                                            navigate(`/patients/${patient.id}`)
                                        }
                                    />
                                </div>
                            </section>
                        )}

                        {/* User profile */}
                        <DashboardCard
                            title="Your workspace"
                            description="A quick overview of your current session."
                            icon={Stethoscope}
                        >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-lg font-semibold text-white">
                                    {fullName
                                        .split(/\s+/)
                                        .filter(Boolean)
                                        .slice(0, 2)
                                        .map((part) => part[0]?.toUpperCase())
                                        .join("") || "U"}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-slate-900">
                                        {fullName}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {user?.username
                                            ? `@${user.username}`
                                            : "Authenticated user"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <Clock3 size={16} />
                                        Last login
                                    </div>

                                    <p className="mt-2 text-sm font-medium text-slate-800">
                                        {isProfileLoading
                                            ? "Loading login information..."
                                            : lastLogin}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-4">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <CalendarDays size={16} />
                                        Today
                                    </div>

                                    <p className="mt-2 text-sm font-medium text-slate-800">
                                        {now.toLocaleDateString([], {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </p>
                                </div>
                            </div>
                        </DashboardCard>
                    </div>

                    {/* Calendar */}
                    <div className="min-w-0">
                        <DashboardCard
                            title="Calendar"
                            description="View dates and plan your day."
                            icon={CalendarDays}
                        >
                            <div className="flex justify-center">
                                <CalendarWithPresets />
                            </div>
                        </DashboardCard>
                    </div>
                </div>
            </div>
        </main>
    );
}