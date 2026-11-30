
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart";

import { Pie, PieChart, Cell } from "recharts";

type DonutChartProps = {
    data: {
        name: string;
        value: number;
    }[];
    format?: (value: number) => string;
};

const COLORS = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
];

export function DonutChart({
    data,
    format = (value) => value.toLocaleString(),
}: DonutChartProps) {
    if (!data.length || data.every((d) => d.value === 0)) {
        return <EmptyChart />;
    }

    const config = Object.fromEntries(
        data.map((d, i) => [
            d.name,
            {
                label: d.name,
                color: COLORS[i % COLORS.length],
            },
        ])
    ) satisfies ChartConfig;

    return (
        <ChartContainer
            config={config}
            className="mx-auto aspect-square max-h-64"
        >
            <PieChart>
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            hideLabel
                            nameKey="name"
                            formatter={(value) => format(Number(value))}
                        />
                    }
                />

                <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    strokeWidth={2}
                >
                    {data.map((d, i) => (
                        <Cell
                            key={d.name}
                            fill={COLORS[i % COLORS.length]}
                        />
                    ))}
                </Pie>
            </PieChart>
        </ChartContainer>
    );
}

export const EmptyChart = () => (
    <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        No data for this period
    </div>
);
