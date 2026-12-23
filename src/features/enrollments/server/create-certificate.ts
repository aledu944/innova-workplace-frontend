import resend from "#/shared/lib/resend.server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import CreateCertificateEmail from "../template/create-certificate-email.template";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";

export const createCertificate = createServerFn({ method: 'POST' })
    .validator(z.object({ enrollmentId: z.uuid("Inscripción inválida") }))
    .handler(
        async ({ data: { enrollmentId } }) => {
            try {
                const { data } = await apiClient.post<{ id: string; studentId: string; }>(`/certificates`, { enrollmentId });
                // El destinatario sale del backend, nunca de lo que mande el navegador.
                const { data: student } = await apiClient.get<{ email: string; }>(`/students/${data.studentId}`);

                await resend.emails.send({
                    from: 'Innova Code <certificates@mail.innova-code.dev>',
                    to: [student.email],
                    subject: 'Certificado de finalización 🥳',
                    react: CreateCertificateEmail({ certificateId: data.id }),
                });

                return {
                    data,
                    error: null
                };

            } catch (error) {
                return handleServerFunctionError(error);
            }
        }
    );
