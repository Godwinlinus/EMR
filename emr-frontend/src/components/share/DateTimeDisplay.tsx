import { formatDate, formatTime } from "@/components/share/Fomats";

interface DateTimeDisplayProps {
    date: string;
}

export default function DateTimeDisplay({ date }: DateTimeDisplayProps) {
    return (
        <div>
            <p className="font-medium">
                {formatDate(date)}
            </p>

            <p className="mt-0.5 text-xs text-muted-foreground">
                {formatTime(date)}
            </p>
        </div>
    );
}