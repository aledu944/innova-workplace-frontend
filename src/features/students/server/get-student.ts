import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { StudentDetailMapper } from "../mappers/student.mapper";
import type { GetStudentResponse } from "../types/get-student-response.interface";

export const getStudent = createServerFn({ method: "GET" })
    .validator(z.object({ id: z.string().uuid("Estudiante inválido") }))
    .handler(async ({ data: { id } }) => {
        const { data } = await apiClient.get<GetStudentResponse>(`/students/${id}`);

        return { student: StudentDetailMapper.fromResponseToEntity(data) };
    });
