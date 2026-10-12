import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";
import type { GetCoursesResponse } from "../types/get-courses-response.interface";
import { CourseMapper } from "../mappers/course.mapper";

export const getCourses = createServerFn({ method: "GET" })
    .validator(listFiltersSchema)
    .handler(async ({ data: filters }) => {
        const { data } = await apiClient.get<GetCoursesResponse>("/courses", {
            params: filters,
        });

        const courses = data.courses.map(CourseMapper.fromResponseToEntity);

        return {
            courses,
            meta: data.meta,
        };
    });
