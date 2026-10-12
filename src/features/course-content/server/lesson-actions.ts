import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { handleServerFunctionError } from "@/shared/helpers";
import { lessonSchema } from "../schema";

const uuid = z.string().uuid();

export const createLesson = createServerFn({ method: "POST" })
    .inputValidator(lessonSchema.extend({ sectionId: uuid }))
    .handler(async ({ data: { sectionId, ...lesson } }) => {
        try {
            const { data } = await apiClient.post<{ message: string }>(`/course-sections/${sectionId}/lessons`, lesson);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const updateLesson = createServerFn({ method: "POST" })
    .inputValidator(lessonSchema.extend({ id: uuid }))
    .handler(async ({ data: { id, ...lesson } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/course-lessons/${id}`, lesson);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const deleteLesson = createServerFn({ method: "POST" })
    .inputValidator(z.object({ id: uuid }))
    .handler(async ({ data: { id } }) => {
        try {
            const { data } = await apiClient.delete<{ message: string }>(`/course-lessons/${id}`);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const reorderLessons = createServerFn({ method: "POST" })
    .inputValidator(z.object({ sectionId: uuid, ids: z.array(uuid).min(1) }))
    .handler(async ({ data: { sectionId, ids } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(
                `/course-sections/${sectionId}/lessons/order`,
                { ids },
            );
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
