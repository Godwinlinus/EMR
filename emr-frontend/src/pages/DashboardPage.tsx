import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Activity,
    ArrowRight,
    CalendarDays,
    Clock3,
    Search,
    ShieldCheck,
    Stethoscope,
    Users,
} from "lucide-react";

import { CalendarWithPresets } from "@/components/components/calendar";
import { useAuthStore } from "@/lib/auth/authStore";
import PatientSearch from "@/features/patients/components/Search";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { useUser } from "@/features/users";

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
            className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 ${className}`}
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

    return (
        <main className="min-h-full w-full bg-slate-50/80 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1600px] space-y-6">
                {/* Welcome hero */}
                <section className="relative isolate overflow-hidden rounded-3xl bg-foreground px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10">
                    

                    <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
                        <div className="min-w-0">

                            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                                Welcome back, {firstName}
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                                Your workspace is ready. Keep patient care,
                                clinical workflows, and daily tasks moving.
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
                                Clock updates every second
                            </div>
                        </div>
                    </div>
                </section>

                {/* Quick access */}
                <section>
                    <div className="mb-3">
                        <h2 className="text-base font-semibold text-slate-900">
                            Quick access
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Jump straight into your daily workflow.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {canViewPatients && (
                            <button
                                type="button"
                                onClick={() => navigate("/patients")}
                                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            >
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-100">
                                    <Users size={22} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-slate-900">
                                        Patient records
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Access and search patient records
                                    </p>
                                </div>

                                <ArrowRight
                                    size={18}
                                    className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700"
                                />
                            </button>
                        )}

                        {canViewPatients && (
                            <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                    <Search size={22} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="mb-2 font-semibold text-slate-900">
                                        Find a patient
                                    </p>

                                    <PatientSearch
                                        className="w-full"
                                        onSelect={(patient) =>
                                            navigate(`/patients/${patient.id}`)
                                        }
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Main dashboard grid */}
                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
                    <div className="space-y-6 xl:col-span-2">
                        {/* Profile / session info */}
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

                        {/* Informational panel, not fake analytics */}
                        <DashboardCard
                            title="Care, coordinated"
                            description="Keep your clinical workflow organized."
                            icon={Activity}
                            className="border-emerald-100 bg-gradient-to-br from-white to-emerald-50/50"
                        >
                            <p className="max-w-2xl text-sm leading-6 text-slate-600">
                                Use patient records to review available
                                information and keep clinical activities
                                organized. Your available features depend on
                                your assigned permissions.
                            </p>

                            {canViewPatients && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/patients")}
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
                                >
                                    Open patient records
                                    <ArrowRight size={16} />
                                </button>
                            )}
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