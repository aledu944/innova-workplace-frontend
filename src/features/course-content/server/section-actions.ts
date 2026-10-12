import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { handleServerFunctionError } from "@/shared/helpers";
import { sectionSchema } from "../schema";

const uuid = z.string().uuid();
const reorderSchema = z.object({ ids: z.array(uuid).min(1) });

export const createSection = createServerFn({ method: "POST" })
    .inputValidator(sectionSchema.extend({ courseId: uuid }))
    .handler(async ({ data: { courseId, title } }) => {
        try {
            const { data } = await apiClient.post<{ message: string }>(`/courses/${courseId}/sections`, { title });
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const updateSection = createServerFn({ method: "POST" })
    .inputValidator(sectionSchema.extend({ id: uuid }))
    .handler(async ({ data: { id, title } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/course-sections/${id}`, { title });
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const deleteSection = createServerFn({ method: "POST" })
    .inputValidator(z.object({ id: uuid }))
    .handler(async ({ data: { id } }) => {
        try {
            const { data } = await apiClient.delete<{ message: string }>(`/course-sections/${id}`);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });

export const reorderSections = createServerFn({ method: "POST" })
    .inputValidator(reorderSchema.extend({ courseId: uuid }))
    .handler(async ({ data: { courseId, ids } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/courses/${courseId}/sections/order`, { ids });
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
