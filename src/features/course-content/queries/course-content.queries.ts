import { queryOptions } from "@tanstack/react-query";

import { getCourseContent } from "../server/get-course-content";

export const courseContentQueries = {
    all: ["course-content"] as const,
    detail: (courseId: string) =>
        queryOptions({
            queryKey: [...courseContentQueries.all, courseId] as const,
            queryFn: () => getCourseContent({ data: { courseId } }),
        }),
};
