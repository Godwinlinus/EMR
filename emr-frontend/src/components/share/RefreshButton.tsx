import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RefreshButtonProps {
    title: string;
    ariaLabel: string;
    onClick: () => void;
    isFetching?: boolean;
}

export default function RefreshButton({
    title,
    ariaLabel,
    onClick,
    isFetching = false,
}: RefreshButtonProps) {
    return (
        <Button
            variant="outline"
            size="icon"
            title={title}
            aria-label={ariaLabel}
            disabled={isFetching}
            onClick={onClick}
        >
            <RefreshCw
                className={`h-4 w-4 ${
                    isFetching ? "animate-spin" : ""
                }`}
            />
        </Button>
    );
}
