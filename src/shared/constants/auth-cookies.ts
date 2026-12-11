export const AUTH_COOKIES = {
    token: "ICW_TOKEN",
    user: "ICW_USER",
} as const;

/** Igual que la expiración del JWT de admin en el backend (1 día). */
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24;

/** La cookie del token no es accesible desde JS (httpOnly): solo la leen las server functions. */
export const authCookieOptions = () => ({
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
});
