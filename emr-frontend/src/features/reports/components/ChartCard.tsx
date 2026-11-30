import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
    title: string;
    loading?: boolean;
    error?: boolean;
    children: ReactNode;
}

export function ChartCard({ title, loading, error, children }: Props) {
    return (
        <Card>
        <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            {loading ? (
            <Skeleton className="h-64 w-full" />
            ) : error ? (
            <div className="flex h-64 items-center justify-center text-sm text-destructive">
                Couldn't load this report
            </div>
            ) : (
            children
            )}
        </CardContent>
        </Card>
    );
}