import { createServerFn } from "@tanstack/react-start";

import { clearSessionCookies } from "#/shared/server/session-cookies";

export const logoutUser = createServerFn({ method: "POST" }).handler(() => {
    clearSessionCookies();
});
