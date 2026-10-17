import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppointmentsByProvider } from "../hooks/queries";
import { usePatientsByIds } from "@/features/patients/hooks/queries";
import { useUsers } from "@/features/users/hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { useAuthStore } from "@/lib/auth/authStore";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateAppointmentDialog } from "../components/CreateAppointmentDialog";
import type { Status } from "../types";

const inputClass = "h-9 rounded-md border bg-transparent px-3 text-sm";

const STATUS_LABELS: Record<Status, string> = {
    scheduled: "Scheduled",
    checked_in: "Checked In",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    no_show: "No Show",
};

const STATUS_STYLES: Record<Status, string> = {
    scheduled: "bg-blue-100 text-blue-700",
    checked_in: "bg-amber-100 text-amber-700",
    in_progress: "bg-purple-100 text-purple-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
    no_show: "bg-red-100 text-red-700",
};

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}

export default function AppointmentsListPage() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);

    const { data: usersPage } = useUsers({ limit: 100 });
    const doctors = usersPage?.data.filter((u) => u.roles?.includes("DOCTOR")) ?? [];

    // Default to the logged-in user if they're a doctor, otherwise the first doctor
    const [providerId, setProviderId] = useState<number | undefined>(undefined);
    const [date, setDate] = useState(todayISO());
    const [statusFilter, setStatusFilter] = useState<Status | "">("");

    const effectiveProviderId = providerId ?? (doctors.some((d) => d.id === user?.id) ? user?.id : doctors[0]?.id);

    const { data, isLoading, isError } = useAppointmentsByProvider(
        effectiveProviderId ?? 0,
        { date },
        { enabled: !!effectiveProviderId },
    );

    const appointments = (data ?? []).filter((a) => !statusFilter || a.status === statusFilter);

    const patientIds = appointments.map((a) => a.patient_id);
    const { lookup: patientLookup } = usePatientsByIds(patientIds);

    const canCreate = useHasAccess({ permissions: [PERMISSIONS.APPOINTMENTS_CREATE] });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold">Appointments</h1>
                {canCreate && <CreateAppointmentDialog defaultDate={date} />}
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <select
                    className={inputClass}
                    value={effectiveProviderId ?? ""}
                    onChange={(e) => setProviderId(Number(e.target.value))}
                >
                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>{doctor.full_name}</option>
                    ))}
                </select>

                <input
                    type="date"
                    className={inputClass}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                />

                <select
                    className={inputClass}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as Status | "")}
                >
                    <option value="">All statuses</option>
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>

            {isLoading && (
                <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-16 rounded-lg" />
                    ))}
                </div>
            )}

            {isError && (
                <p className="text-sm text-destructive">
                    Couldn't load appointments. Try refreshing the page.
                </p>
            )}

            {!isLoading && !isError && appointments.length === 0 && (
                <p className="text-sm text-muted-foreground">
                    No appointments for this provider on this date.
                </p>
            )}

            {!isLoading && !isError && appointments.length > 0 && (
                <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                            <tr>
                                <th className="p-3 font-medium">Time</th>
                                <th className="p-3 font-medium">Patient</th>
                                <th className="p-3 font-medium">Type</th>
                                <th className="p-3 font-medium">Status</th>
                                <th className="p-3 font-medium"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {appointments
                                .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start))
                                .map((appointment) => {
                                    const patient = patientLookup.get(appointment.patient_id);
                                    const start = new Date(appointment.scheduled_start);
                                    const end = new Date(appointment.scheduled_end);

                                    return (
                                        <tr
                                            key={appointment.id}
                                            className="cursor-pointer hover:bg-muted/30"
                                            onClick={() => navigate(`/appointments/${appointment.id}`)}
                                        >
                                            <td className="p-3">
                                                {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                                {" – "}
                                                {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            </td>
                                            <td className="p-3">
                                                {patient?.name || `Patient #${appointment.patient_id}`}
                                            </td>
                                            <td className="p-3">{appointment.appointment_type}</td>
                                            <td className="p-3">
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[appointment.status]}`}
                                                >
                                                    {STATUS_LABELS[appointment.status]}
                                                </span>
                                            </td>
                                            <td className="p-3 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/appointments/${appointment.id}`);
                                                    }}
                                                >
                                                    View
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}