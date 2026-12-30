import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start-server";
import { isRedirect, redirect } from "@tanstack/react-router";

import apiClient from "#/shared/lib/api-client";
import { AUTH_COOKIES } from "#/shared/constants/auth-cookies";
import { setSessionCookies } from "#/shared/server/session-cookies";
import type { CheckStatusResponse } from "../types/login-response.interface";

export const getSession = createServerFn({ method: "GET" }).handler(async () => {
    if (!getCookie(AUTH_COOKIES.token)) {
        throw redirect({ to: "/auth/login" });
    }

    let user = readUser(getCookie(AUTH_COOKIES.user));

    try {
        // El backend valida el token y devuelve uno renovado: la sesión se extiende con el uso.
        const { data } = await apiClient.get<CheckStatusResponse>("/auth/check-status");
        setSessionCookies(data.token, data.user);
        user = data.user;
    } catch (error) {
        // 401: el interceptor ya borró las cookies y armó el redirect.
        if (isRedirect(error)) throw error;
        // Backend caído u otro fallo: no se cierra la sesión por eso.
        console.error("[sesión] no se pudo validar el token", error);
    }

    // El token es httpOnly y no debe llegar al cliente: solo lo que muestra el menú.
    return { authenticated: true, name: user?.name ?? "", email: user?.email ?? "" };
});

const readUser = (cookie: string | undefined): { name?: string; email?: string } | undefined => {
    try {
        return cookie ? JSON.parse(cookie) : undefined;
    } catch {
        return undefined;
    }
};
