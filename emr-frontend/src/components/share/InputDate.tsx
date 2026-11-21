export default function InputDate({
    id,
    value,
    onChange,
    className,
}: {
    id: string;
    value: string;
    onChange: (value: string) => void;
    className?: string;
}) {
    return (
        <input
            id={id}
            type="date"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={className}
        />
    );
}