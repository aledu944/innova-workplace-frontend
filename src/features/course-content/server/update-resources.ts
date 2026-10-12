import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { handleServerFunctionError } from "@/shared/helpers";
import { resourcesSchema } from "../schema";

export const updateResources = createServerFn({ method: "POST" })
    .inputValidator(resourcesSchema.extend({ courseId: z.string().uuid("Curso inválido") }))
    .handler(async ({ data: { courseId, repositoryUrl, slidesUrl, docs } }) => {
        try {
            const { data } = await apiClient.put<{ message: string }>(`/courses/${courseId}/resources`, {
                repositoryUrl: repositoryUrl || undefined,
                slidesUrl: slidesUrl || undefined,
                docs,
            });

            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
