import { render, toPlainText } from "@react-email/render";

import { getResend } from "#/shared/lib/resend.server";

import type { EmailContent } from "../entities/email-content.entity";
import { MassEmailTemplate } from "../template/mass-email.template";
import { getMassEmailConfig } from "./mass-email-config.server";

export interface OutgoingEmail {
    to: string;
    content: EmailContent;
}

export interface BatchResult {
    sent: number;
    failures: { email: string; reason: string }[];
}

const toResendPayload = async ({ to, content }: OutgoingEmail) => {
    const { from, replyTo } = getMassEmailConfig();
    const html = await render(MassEmailTemplate({ content }));

    return {
        from,
        to: [to],
        replyTo,
        subject: content.subject,
        html,
        text: toPlainText(html),
    };
};

/**
 * Envía hasta 100 correos en una sola llamada a la API batch de Resend.
 * Con `batchValidation: "permissive"` un correo inválido no tumba al resto.
 * En modo prueba solo registra en el log.
 */
export const sendEmailBatch = async (emails: OutgoingEmail[], idempotencyKey: string): Promise<BatchResult> => {
    if (!emails.length) return { sent: 0, failures: [] };

    const payload = await Promise.all(emails.map(toResendPayload));

    if (getMassEmailConfig().dryRun) {
        for (const email of payload) {
            console.info(`[correo masivo · prueba] para=${email.to[0]} asunto="${email.subject}"`);
        }
        return { sent: payload.length, failures: [] };
    }

    const { data, error } = await getResend().batch.send(payload, { batchValidation: "permissive", idempotencyKey });

    if (error || !data) {
        const reason = error?.message ?? "Resend no respondió";
        console.error("[correo masivo] falló el lote:", reason);
        return { sent: 0, failures: emails.map((email) => ({ email: email.to, reason })) };
    }

    const failures = data.errors.map(({ index, message }) => ({ email: emails[index]?.to ?? "?", reason: message }));
    return { sent: emails.length - failures.length, failures };
};

/** Un solo correo (bienvenida automática). Lanza si Resend devuelve error. */
export const sendEmail = async (email: OutgoingEmail) => {
    const payload = await toResendPayload(email);

    if (getMassEmailConfig().dryRun) {
        console.info(`[correo · prueba] para=${email.to} asunto="${payload.subject}"`);
        return;
    }

    const { error } = await getResend().emails.send(payload);
    if (error) throw new Error(error.message);
};
