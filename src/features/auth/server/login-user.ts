import { createServerFn } from "@tanstack/react-start";

import { loginSchema } from "../schemas";
import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import type { LoginResponse } from "../types/login-response.interface";
import { setSessionCookies } from "#/shared/server/session-cookies";



export const loginUser = createServerFn({ method: "POST" })
    .validator(loginSchema)
    .handler(
        async ({ data: credentials }) => {

            try {
                const { data } = await apiClient.post<LoginResponse>("/auth/login", credentials);
                setSessionCookies(data.token, data.user);

                return {
                    data,
                    error: null
                };

            } catch (error) {
                return handleServerFunctionError(error);
            }
        }
    );
