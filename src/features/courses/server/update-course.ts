import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { courseUpdateSchema } from "../schema";
import { handleServerFunctionError } from "#/shared/helpers";

export const updateCourse = createServerFn({ method: "POST" })
    .validator(courseUpdateSchema)
    .handler(async ({ data: course }) => {
        const { id, instructorId, priceBob, priceUsd, ...courseValues } = course;

        try {
            const { data } = await apiClient.patch<{ message: string }>(`/courses/${id}`, {
                ...courseValues,
                prices: [
                    { currency: "BOB", amount: priceBob },
                    { currency: "USD", amount: priceUsd },
                ],
                instructorId: instructorId || undefined,
            });

            return {
                data,
                error: null,
            };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
