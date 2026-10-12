import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { CourseContent } from "../entities/course-content.entity";

export const getCourseContent = createServerFn({ method: "GET" })
    .inputValidator(z.object({ courseId: z.string().uuid("Curso inválido") }))
    .handler(async ({ data: { courseId } }) => {
        const { data } = await apiClient.get<{ course: CourseContent }>(`/courses/${courseId}/content`);

        return { content: data.course };
    });
