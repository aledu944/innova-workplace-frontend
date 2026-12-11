import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start-server";
import { redirect } from "@tanstack/react-router";

import { AUTH_COOKIES } from "#/shared/constants/auth-cookies";

export const getSession = createServerFn({ method: "GET" }).handler(() => {
    const token = getCookie(AUTH_COOKIES.token);

    if (!token) {
        throw redirect({ to: "/auth/login" });
    }

    // Solo confirma que hay sesión: el token es httpOnly y no debe llegar al cliente.
    return { authenticated: true };
});
