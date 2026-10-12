import type { PaginatedResponse } from "#/shared/types/pagination";

export interface UserResponse {
    id: string;
    name: string;
    lastName: string;
    email: string;
    createdAt: string;
    updatedAt: string;
}

export type GetUsersResponse = PaginatedResponse<UserResponse, "users">;
