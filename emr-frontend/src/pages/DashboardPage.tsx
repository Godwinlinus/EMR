import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { CalendarWithPresets } from "@/components/components/calendar";
import { useAuthStore } from "@/lib/auth/authStore";


import PatientSearch from "@/features/patients/components/Search";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";


function Card({
    title,
    children,
    className = "",
}: {
    title?: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section className={`rounded-md bg-white p-5 shadow-sm ${className}`}>
            {title && <h2 className="mb-4 text-sm font-semibold text-gray-900">{title}</h2>}
            {children}
        </section>
    );
}

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);

    const navigate = useNavigate();

    const canViewPatients = useHasAccess({permissions: [PERMISSIONS.PATIENTS_VIEW]})

    // live clock
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);

    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const dateLabel = now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" });


    return (
        <div className="min-h-full w-full bg-gray-50 p-6 md:p-8">

            {/* Top row */}
            <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <p className="text-lg font-semibold text-gray-900">
                        Welcome, {user?.username ?? "User"}!
                    </p>

                    <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-green-700">
                        {time}
                    </p>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                    {dateLabel}
                </p>

                {canViewPatients && (
                    <div className="w-full sm:w-72 sm:shrink-0">
                        <PatientSearch
                            className="w-full"
                            onSelect={(patient) =>
                                navigate(`/patients/${patient.id}`)
                            }
                        />
                    </div>
                )}
            </Card>

            {/* Main grid */}
            <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
                {/* Left: agenda + chart */}
                <div className="space-y-4 xl:col-span-2">
                </div>

                {/* Right: calendar + updates */}
                <div className="space-y-4">
                    <Card title="Calendar">
                        <CalendarWithPresets />
                    </Card>
                </div>
            </div>
        </div>
    );
}