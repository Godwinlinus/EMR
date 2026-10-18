import { Link } from "react-router-dom"; // adjust if you use another router
import { useInventoryItems } from "@/features/inventory";
import { CardContent, CardHeader, CardTitle } from "../ui/card";

export default function LowStock() {
    const { data, isLoading, isError } = useInventoryItems({
        low_stock: true,
        limit: 8,
    });

    const items = data?.data ?? []; // use `data ?? []` if hover shows a plain array

    return (
        <div>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold">Low stock</CardTitle>
                <Link to="/inventory" className="text-xs text-blue-600 underline">
                    View all
                </Link>
            </CardHeader>

            <CardContent className="p-0">
                {isLoading ? (
                    <p className="p-4 text-sm text-gray-500">Loading…</p>
                ) : isError ? (
                    <p className="p-4 text-sm text-red-600">Couldn't load stock.</p>
                ) : items.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500">Nothing running low.</p>
                ) : (
                    <ul className="divide-y">
                        {items.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between px-4 py-3 text-sm"
                            >
                                <span className="font-medium text-gray-900">{item.name}</span>
                                <span className="text-gray-600">
                                    <span className="font-semibold text-red-600">
                                        {item.quantity_on_hand}
                                    </span>
                                    {" / "}
                                    {item.reorder_level}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </div>
    );
}