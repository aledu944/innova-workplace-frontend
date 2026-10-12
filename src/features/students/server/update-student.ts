
import { createServerFn } from "@tanstack/react-start";
import { studentUpdateSchema } from "../schema";
import apiClient from "@/shared/lib/api-client";
import { handleServerFunctionError } from "@/shared/helpers";

export const updateStudent = createServerFn({ method: "POST" })
    .validator(studentUpdateSchema)
    .handler(
        async ({ data: student }) => {

            const { id, ...studentValues } = student;

            try {
                const { data } = await apiClient.patch(`/students/${id}`, studentValues);

                return {
                    data,
                    error: null
                };

            } catch (error) {
                return handleServerFunctionError(error);
            }
        }
    );