import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from "recharts";

export function BarSummary({ data }: { data: { name: string; value: number }[] }) {
    if (!data.length) return <EmptyChart />;
    const config = { value: { label: "Count", color: "var(--chart-1)" } } satisfies ChartConfig;

    return (
        <ChartContainer config={config} className="h-64 w-full">
        <BarChart data={data} layout="vertical" margin={{ left: 8 }}>
            <CartesianGrid horizontal={false} />
            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={90} />
            <XAxis type="number" allowDecimals={false} hide />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="value" fill="var(--color-value)" radius={4} />
        </BarChart>
        </ChartContainer>
    );
}

export const EmptyChart = () => (
    <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No data for this period
    </div>
);