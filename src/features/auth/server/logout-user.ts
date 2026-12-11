import { createServerFn } from "@tanstack/react-start";
import { deleteCookie } from "@tanstack/react-start-server";

import { AUTH_COOKIES } from "#/shared/constants/auth-cookies";

export const logoutUser = createServerFn({ method: "POST" }).handler(() => {
    deleteCookie(AUTH_COOKIES.token, { path: "/" });
    deleteCookie(AUTH_COOKIES.user, { path: "/" });
});
