import { queryOptions } from "@tanstack/react-query";

import type { ListFilters } from "#/shared/schemas/list-filters.schema";
import { getStudent } from "../server/get-student";
import { getStudentStats } from "../server/get-student-stats";
import { getStudents } from "../server/get-students";

export const studentsQueries = {
    all: ["students"] as const,
    lists: () => [...studentsQueries.all, "list"] as const,
    list: (filters: ListFilters) =>
        queryOptions({
            queryKey: [...studentsQueries.lists(), filters] as const,
            queryFn: () => getStudents({ data: filters }),
        }),
    details: () => [...studentsQueries.all, "detail"] as const,
    detail: (id: string) =>
        queryOptions({
            queryKey: [...studentsQueries.details(), id] as const,
            queryFn: () => getStudent({ data: { id } }),
        }),
    stats: () =>
        queryOptions({
            queryKey: [...studentsQueries.all, "stats"] as const,
            queryFn: () => getStudentStats(),
            staleTime: 60 * 60_000,
        }),
};
