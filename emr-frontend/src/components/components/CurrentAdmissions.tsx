import { useAdmissionByStatus } from "@/features/admissions/hooks/queries";

export default function CurrentAdmissions () {

    const {
        data,
        isLoading,
        isError,
    } = useAdmissionByStatus("admitted");

    const total = data?.length ?? 0;

    return (
        <section className="rounded-md bg-white p-5 shadow-sm">
            <p className="mt-1 text-sm font-bold text-gray-900">Current admissions</p>

            <p className="mt-4 text-4xl mt-3 font-mono font-semibold tabular-nums text-green-700">
                {isLoading ? "…" : isError ? "—" : total}
            </p>
        </section>
    );
}