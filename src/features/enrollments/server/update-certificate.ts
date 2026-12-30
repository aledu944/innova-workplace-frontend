import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import { certificateUpdateSchema } from "../schema";

export const updateCertificate = createServerFn({ method: "POST" })
    .validator(certificateUpdateSchema)
    .handler(async ({ data: { certificateId, ...changes } }) => {
        try {
            const { data } = await apiClient.patch<{ id: string }>(`/certificates/${certificateId}`, changes);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
