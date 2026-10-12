import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";
import { UserMapper } from "../mappers/user.mapper";
import type { GetUsersResponse } from "../types/get-users-response.interface";

export const getUsers = createServerFn({ method: "GET" })
    .validator(listFiltersSchema)
    .handler(async ({ data: filters }) => {
        const { data } = await apiClient.get<GetUsersResponse>("/users", { params: filters });

        return {
            users: data.users.map(UserMapper.fromResponseToEntity),
            meta: data.meta,
        };
    });
