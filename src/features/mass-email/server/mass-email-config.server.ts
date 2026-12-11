import { DEFAULT_STUDENT_PORTAL_URL } from "../constants/email-variables";

/**
 * Configuración del correo masivo (solo servidor):
 * - `STUDENT_PORTAL_URL`: web del estudiante (Innova-Code-Web) para los enlaces al aula.
 * - `MASS_EMAIL_FROM`: remitente; el dominio debe estar verificado en Resend.
 * - `MASS_EMAIL_REPLY_TO`: opcional, a dónde llegan las respuestas.
 * - `MASS_EMAIL_DRY_RUN=true`: no envía nada, solo lo registra en el log.
 *   Sin `RESEND_API_KEY` también se trabaja en modo prueba.
 */
export const getMassEmailConfig = () => ({
    portalUrl: process.env.STUDENT_PORTAL_URL?.trim() || DEFAULT_STUDENT_PORTAL_URL,
    from: process.env.MASS_EMAIL_FROM?.trim() || "Innova Code <hola@mail.innova-code.dev>",
    replyTo: process.env.MASS_EMAIL_REPLY_TO?.trim() || undefined,
    dryRun: process.env.MASS_EMAIL_DRY_RUN === "true" || !process.env.RESEND_API_KEY,
});
