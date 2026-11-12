import { queryOptions } from "@tanstack/react-query";

import type { ListFilters } from "#/shared/schemas/list-filters.schema";
import { getPromotions } from "../server/get-promotions";

export const promotionsQueries = {
    all: ["promotions"] as const,
    lists: () => [...promotionsQueries.all, "list"] as const,
    list: (filters: ListFilters) =>
        queryOptions({
            queryKey: [...promotionsQueries.lists(), filters] as const,
            queryFn: () => getPromotions({ data: filters }),
        }),
};
