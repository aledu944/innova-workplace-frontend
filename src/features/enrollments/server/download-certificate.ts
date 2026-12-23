import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";

export const downloadCertificate = createServerFn({ method: 'POST' })
    // Un UUID y nada más: el valor va dentro de la ruta que se llama con el token del admin.
    .validator(z.uuid("Certificado inválido"))
    .handler(
        async ({ data: certificateId }) => {
            try {
                const { data } = await apiClient.get<ArrayBuffer>(
                    `/certificates/generate/${certificateId}`,
                    { responseType: 'arraybuffer' },
                );

                return {
                    data: Buffer.from(data).toString('base64'),
                    error: null,
                };

            } catch (error) {
                return handleServerFunctionError(error);
            }
        }
    );
