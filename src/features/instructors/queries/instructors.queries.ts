import { queryOptions } from "@tanstack/react-query";

import type { ListFilters } from "#/shared/schemas/list-filters.schema";
import { getInstructors } from "../server/get-instructors";

export const instructorsQueries = {
    all: ["instructors"] as const,
    lists: () => [...instructorsQueries.all, "list"] as const,
    list: (filters: ListFilters) =>
        queryOptions({
            queryKey: [...instructorsQueries.lists(), filters] as const,
            queryFn: () => getInstructors({ data: filters }),
        }),
};
