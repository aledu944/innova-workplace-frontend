import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import { handleServerFunctionError } from "#/shared/helpers";
import { signatureUpdateSchema } from "../schema";

/** `signature: null` quita la firma. */
export const updateSignature = createServerFn({ method: "POST" })
    .validator(signatureUpdateSchema)
    .handler(async ({ data: { id, signature } }) => {
        const path = `/instructors/${id}/signature`;
        try {
            const { data } = signature
                ? await apiClient.put<{ message: string }>(path, { signature })
                : await apiClient.delete<{ message: string }>(path);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
