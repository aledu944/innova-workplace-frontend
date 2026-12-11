import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import { handleServerFunctionError } from "#/shared/helpers";
import { instructorUpdateSchema } from "../schema";

export const updateInstructor = createServerFn({ method: "POST" })
    .validator(instructorUpdateSchema)
    .handler(async ({ data: { id, ...instructor } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/instructors/${id}`, instructor);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
