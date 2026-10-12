import { queryOptions } from "@tanstack/react-query";

import type { ListFilters } from "#/shared/schemas/list-filters.schema";
import { getUsers } from "../server/get-users";

export const usersQueries = {
    all: ["users"] as const,
    lists: () => [...usersQueries.all, "list"] as const,
    list: (filters: ListFilters) =>
        queryOptions({
            queryKey: [...usersQueries.lists(), filters] as const,
            queryFn: () => getUsers({ data: filters }),
        }),
};
