import { useAppointmentsByProvider } from "@/features/appointments";
import { useAuthStore } from "@/lib/auth/authStore";

export default function CurrentAppoinments () {

    const user = useAuthStore((state) => state.user);
    const today = new Date().toLocaleDateString("en-CA");

    const { data, isLoading, isError } = useAppointmentsByProvider(
        user?.id ?? 0,
        { date: today }
    );

    const total = data?.length ?? 0;

    return (
        <section className="rounded-md bg-white p-5 shadow-sm">
            <p className="mt-1 text-sm font-bold text-gray-900">Today's appoinments</p>
            <p className="mt-4 text-4xl mt-3 font-mono font-semibold tabular-nums text-green-700">
                {isLoading ? "…" : isError ? "—" : total}
            </p>
        </section>
    );
}