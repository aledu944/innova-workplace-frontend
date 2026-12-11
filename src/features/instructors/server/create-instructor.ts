import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import { handleServerFunctionError } from "#/shared/helpers";
import { instructorSchema } from "../schema";

export const createInstructor = createServerFn({ method: "POST" })
    .validator(instructorSchema)
    .handler(async ({ data: instructor }) => {
        try {
            const { data } = await apiClient.post<{ message: string }>("/instructors", instructor);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
