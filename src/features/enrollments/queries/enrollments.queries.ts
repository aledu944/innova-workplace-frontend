import { queryOptions } from "@tanstack/react-query";

import type { EnrollmentFilters } from "../schema";
import { getEnrollmentCounts } from "../server/get-enrollment-counts";
import { getEnrollments } from "../server/get-enrollments";

export const enrollmentsQueries = {
    all: ["enrollments"] as const,
    lists: () => [...enrollmentsQueries.all, "list"] as const,
    list: (filters: EnrollmentFilters) =>
        queryOptions({
            queryKey: [...enrollmentsQueries.lists(), filters] as const,
            queryFn: () => getEnrollments({ data: filters }),
        }),
    /** Cuelga de `all`: crear una inscripción invalida también los conteos. */
    countsByCourse: () =>
        queryOptions({
            queryKey: [...enrollmentsQueries.all, "counts-by-course"] as const,
            queryFn: () => getEnrollmentCounts(),
        }),
};
