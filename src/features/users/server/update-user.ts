import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import { handleServerFunctionError } from "#/shared/helpers";
import { updateUserSchema } from "../schema";

export const updateUser = createServerFn({ method: "POST" })
    .validator(updateUserSchema)
    .handler(async ({ data: { id, ...user } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/users/${id}`, user);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
