import { queryOptions } from "@tanstack/react-query";

import type { EnrollmentFilters } from "../schema";
import { getEnrollments } from "../server/get-enrollments";

export const enrollmentsQueries = {
    all: ["enrollments"] as const,
    lists: () => [...enrollmentsQueries.all, "list"] as const,
    list: (filters: EnrollmentFilters) =>
        queryOptions({
            queryKey: [...enrollmentsQueries.lists(), filters] as const,
            queryFn: () => getEnrollments({ data: filters }),
        }),
};
