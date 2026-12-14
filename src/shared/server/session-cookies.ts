import { deleteCookie, setCookie } from "@tanstack/react-start-server";

import { AUTH_COOKIES, authCookieOptions } from "#/shared/constants/auth-cookies";

/** Segundos que le quedan al JWT según su `exp`. Solo lee el payload: la firma la valida el backend. */
const tokenLifetime = (token: string) => {
    try {
        const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as { exp?: number; };
        return payload.exp ? Math.max(0, payload.exp - Math.floor(Date.now() / 1000)) : undefined;
    } catch {
        return undefined;
    }
};

/** Las cookies duran lo mismo que el token, para que nunca le sobrevivan. */
export const setSessionCookies = (token: string, user: unknown) => {
    const options = authCookieOptions();
    const maxAge = tokenLifetime(token) ?? options.maxAge;

    setCookie(AUTH_COOKIES.token, token, { ...options, maxAge });
    setCookie(AUTH_COOKIES.user, JSON.stringify(user), { ...options, maxAge });
};

export const clearSessionCookies = () => {
    deleteCookie(AUTH_COOKIES.token, { path: "/" });
    deleteCookie(AUTH_COOKIES.user, { path: "/" });
};
