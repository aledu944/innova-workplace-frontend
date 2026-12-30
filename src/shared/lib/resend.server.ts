import { Resend } from 'resend';

let client: Resend | undefined;

export const hasResendKey = () => Boolean(process.env.RESEND_API_KEY);

/**
 * Se crea al usarlo, no al importar: sin `RESEND_API_KEY` el constructor lanza y
 * tumbaba cualquier server function que importara el correo (p. ej. inscribir).
 */
export const getResend = () => (client ??= new Resend(process.env.RESEND_API_KEY));
