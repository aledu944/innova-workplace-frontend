import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import { handleServerFunctionError } from "@/shared/helpers";
import { createUserSchema } from "../schema";

export const createUser = createServerFn({ method: "POST" })
    .validator(createUserSchema)
    .handler(async ({ data: user }) => {
        try {
            const { data } = await apiClient.post<{ message: string }>("/users", user);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
