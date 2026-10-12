import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";
import type { GetInstructorsResponse } from "../types/get-instructors-response.interface";
import { InstructorMapper } from "../mappers/instructor.mapper";

export const getInstructors = createServerFn({ method: "GET" })
    .validator(listFiltersSchema)
    .handler(async ({ data: filters }) => {
        const { data } = await apiClient.get<GetInstructorsResponse>("/instructors", {
            params: filters,
        });

        const instructors = data.instructors.map(InstructorMapper.fromResponseToEntity);

        return {
            instructors,
            meta: data.meta,
        };
    });
