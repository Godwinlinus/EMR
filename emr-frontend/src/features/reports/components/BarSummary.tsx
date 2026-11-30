import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, Cell, CartesianGrid, XAxis, YAxis } from "recharts";

interface Row { name: string; value: number; fill?: string }

export function BarSummary({ data }: { data: Row[] }) {
    if (!data.length) return <EmptyChart />;
    const config = { value: { label: "Appointments", color: "var(--chart-1)" } } satisfies ChartConfig;

    return (
        <ChartContainer config={config} className="h-64 w-full">
            <BarChart accessibilityLayer data={data} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid horizontal={false} />
                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={90} />
                <XAxis type="number" allowDecimals={false} hide />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey="value" radius={4}>
                    {data.map((d) => (
                        <Cell key={d.name} fill={d.fill ?? "var(--color-value)"} />
                    ))}
                </Bar>
            </BarChart>
        </ChartContainer>
    );
}

export const EmptyChart = () => (
    <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No data for this period
    </div>
);