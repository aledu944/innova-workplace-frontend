import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { handleServerFunctionError } from "#/shared/helpers";
import apiClient from "#/shared/lib/api-client";

import { MASS_EMAIL_BATCH_SIZE } from "../constants/audiences";
import { RecipientMapper } from "../mappers/recipient.mapper";
import { emailCompositionSchema } from "../schemas/email-composition.schema";
import { recipientFiltersQuerySchema } from "../schemas/recipient-filters.schema";
import type { RecipientsPageResponse } from "../types/recipients-response.interface";
import { composeEmail } from "../utils/compose-email";
import { sendEmailBatch } from "./mailer.server";
import { getMassEmailConfig } from "./mass-email-config.server";

export const sendMassEmailBatchSchema = z.object({
    /** Identifica el envío completo: junto al cursor forma la clave de idempotencia del lote. */
    runId: z.uuid(),
    filters: recipientFiltersQuerySchema,
    cursor: z.uuid().nullable(),
    composition: emailCompositionSchema,
});

/**
 * Envía UN lote: pide al backend la siguiente página de destinatarios (máx. 100),
 * personaliza cada correo y lo manda con la API batch de Resend.
 * El panel la llama en bucle con `nextCursor` hasta que vuelve `null`.
 * El backend exige la sesión del panel, así que sin sesión no se resuelve ningún destinatario.
 */
export const sendMassEmailBatch = createServerFn({ method: "POST" })
    .validator(sendMassEmailBatchSchema)
    .handler(async ({ data: { runId, filters, cursor, composition } }) => {
        try {
            const { data } = await apiClient.get<RecipientsPageResponse>("/mass-email/recipients", {
                params: { ...filters, cursor: cursor ?? undefined, limit: MASS_EMAIL_BATCH_SIZE },
                paramsSerializer: { indexes: null },
            });

            const { portalUrl, dryRun } = getMassEmailConfig();
            const emails = data.recipients.map(RecipientMapper.fromResponseToEntity).map((recipient) => ({
                to: recipient.email,
                content: composeEmail(composition, recipient, portalUrl),
            }));

            const result = await sendEmailBatch(emails, `${runId}:${cursor ?? "inicio"}`);

            return {
                data: {
                    processed: emails.length,
                    sent: result.sent,
                    failures: result.failures,
                    nextCursor: data.nextCursor,
                    dryRun,
                },
                error: null,
            };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
