import { redirect } from "@tanstack/react-router";
import { deleteCookie, getCookie } from "@tanstack/react-start-server";
import axios, { isAxiosError } from "axios";

import { AUTH_COOKIES } from "#/shared/constants/auth-cookies";

const apiClient = axios.create({
    baseURL: process.env.API_URL,
});

apiClient.interceptors.request.use((config) => {
    const token = getCookie(AUTH_COOKIES.token);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Token vencido (dura 1 día) o inválido: se borra la sesión y se vuelve al login,
// en vez de mostrar un error genérico. El 401 del propio login es "credenciales inválidas".
apiClient.interceptors.response.use(undefined, (error: unknown) => {
    const isSessionRejected =
        isAxiosError(error) && error.response?.status === 401 && Boolean(error.config?.headers?.Authorization) && error.config?.url !== "/auth/login";

    if (isSessionRejected) {
        deleteCookie(AUTH_COOKIES.token, { path: "/" });
        deleteCookie(AUTH_COOKIES.user, { path: "/" });
        return Promise.reject(redirect({ to: "/auth/login" }));
    }

    return Promise.reject(error);
});

export default apiClient;
