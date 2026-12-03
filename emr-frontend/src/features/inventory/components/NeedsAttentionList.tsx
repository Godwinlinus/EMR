import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ItemResponse } from "../types";

export function NeedsAttentionList({ items, viewAllPath }: { items: ItemResponse[]; viewAllPath: string }) {
    if (!items.length) {
        return (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                Nothing needs restocking right now
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <ul className="divide-y">
                {items.map((item) => {
                    const empty = item.quantity_on_hand === 0;
                    return (
                        <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{item.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {item.category ?? "Uncategorized"} · {item.quantity_on_hand} {item.unit ?? ""} on hand
                                    {item.reorder_level != null && ` (reorder at ${item.reorder_level})`}
                                </p>
                            </div>
                            <Badge variant={empty ? "destructive" : "secondary"}>
                                {empty ? "None left" : "Low stock"}
                            </Badge>
                        </li>
                    );
                })}
            </ul>

            <Button
                variant="ghost"
                size="sm"
                className="w-full"
                nativeButton={false}
                render={<Link to={viewAllPath} />}
            >
                View all
            </Button>
        </div>
    );
}