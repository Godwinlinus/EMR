import { ChevronDown } from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

export default function CategoryFilter({
    categories,
    selectedCategory,
    onCategoryChange,
}: {
    categories: string[];
    selectedCategory: string | undefined;
    onCategoryChange: (category: string | undefined) => void;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
                <span>
                    {selectedCategory ?? "All Categories"}
                </span>
                <ChevronDown className="ml-2 h-4 w-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuRadioGroup
                    value={selectedCategory ?? ""}
                    onValueChange={(value) =>
                        onCategoryChange(value || undefined)
                    }
                >
                    <DropdownMenuRadioItem value="">
                        All Categories
                    </DropdownMenuRadioItem>

                    <DropdownMenuSeparator />

                    {categories.map((category) => (
                        <DropdownMenuRadioItem
                            key={category}
                            value={category}
                        >
                            {category}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}