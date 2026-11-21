interface TableColumn {
    label: string;
    className?: string;
}

interface TableHeaderProps {
    columns: TableColumn[];
    className?: string;
}

export default function TableHeader({
    columns,
    className = "",
}: TableHeaderProps) {
    return (
        <thead>
            <tr
                className={`border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground ${className}`}
            >
                {columns.map((column, index) => (
                    <th
                        key={`${column.label}-${index}`}
                        className={`px-5 py-3 font-medium ${column.className ?? ""}`}
                    >
                        {column.label}
                    </th>
                ))}
            </tr>
        </thead>
    );
}
