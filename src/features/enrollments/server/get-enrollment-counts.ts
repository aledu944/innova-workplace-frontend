import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";

interface GetEnrollmentCountsResponse {
    counts: { courseId: string; enrollments: number }[];
}

/** Inscritos por curso (endpoint protegido del backend). Devuelve un mapa courseId → cantidad. */
export const getEnrollmentCounts = createServerFn({ method: "GET" }).handler(async () => {
    const { data } = await apiClient.get<GetEnrollmentCountsResponse>("/enrollments/counts-by-course");

    return Object.fromEntries(data.counts.map(({ courseId, enrollments }) => [courseId, enrollments])) as Record<string, number>;
});
