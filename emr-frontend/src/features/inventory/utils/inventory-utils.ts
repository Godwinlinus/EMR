import type { ItemResponse } from "../types";

const NO_RATIO = Number.MAX_SAFE_INTEGER;

export const sortByUrgency = (items: ItemResponse[]) => {
    const ratio = (i: ItemResponse) =>
        i.reorder_level ? i.quantity_on_hand / i.reorder_level : NO_RATIO;

    return [...items].sort((a, b) => ratio(a) - ratio(b));
};

