import { queryOptions } from "@tanstack/react-query";

import type { ListFilters } from "#/shared/schemas/list-filters.schema";
import { getCourse } from "../server/get-course";
import { getCourses } from "../server/get-courses";

export const coursesQueries = {
    all: ["courses"] as const,
    lists: () => [...coursesQueries.all, "list"] as const,
    list: (filters: ListFilters) =>
        queryOptions({
            queryKey: [...coursesQueries.lists(), filters] as const,
            queryFn: () => getCourses({ data: filters }),
        }),
    details: () => [...coursesQueries.all, "detail"] as const,
    detail: (slug: string) =>
        queryOptions({
            queryKey: [...coursesQueries.details(), slug] as const,
            queryFn: () => getCourse({ data: { slug } }),
        }),
};
