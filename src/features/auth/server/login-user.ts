import { createServerFn } from "@tanstack/react-start";
import { setCookie } from "@tanstack/react-start-server";

import { loginSchema } from "../schemas";
import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import type { LoginResponse } from "../types/login-response.interface";
import { AUTH_COOKIES, authCookieOptions } from "#/shared/constants/auth-cookies";



export const loginUser = createServerFn({ method: "POST" })
    .validator(loginSchema)
    .handler(
        async ({ data: credentials }) => {

            try {
                const { data } = await apiClient.post<LoginResponse>("/auth/login", credentials);
                setCookie(AUTH_COOKIES.token, data.token, authCookieOptions());
                setCookie(AUTH_COOKIES.user, JSON.stringify(data.user), authCookieOptions());

                return {
                    data,
                    error: null
                };

            } catch (error) {
                return handleServerFunctionError(error);
            }
        }
    );
