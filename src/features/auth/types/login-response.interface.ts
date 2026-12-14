import type { AuthUser } from "./auth-user.type";


export interface LoginResponse {
    user:  AuthUser;
    token: string;
}


export interface CheckStatusResponse {
    user:  Pick<AuthUser, "id" | "name" | "email">;
    token: string;
}
