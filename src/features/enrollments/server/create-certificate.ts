import { getResend, hasResendKey } from "#/shared/lib/resend.server";
import { createServerFn } from "@tanstack/react-start";

import CreateCertificateEmail from "../template/create-certificate-email.template";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import { certificateCreateSchema } from "../schema";

export const createCertificate = createServerFn({ method: 'POST' })
    .validator(certificateCreateSchema)
    .handler(
        async ({ data: certificate }) => {
            try {
                const { data } = await apiClient.post<{ id: string; studentId: string; }>(`/certificates`, certificate);
                // El destinatario sale del backend, nunca de lo que mande el navegador.
                const { data: student } = await apiClient.get<{ email: string; }>(`/students/${data.studentId}`);

                // Sin clave de Resend el certificado se emite igual; el panel avisa que no se envió.
                if (hasResendKey()) {
                    await getResend().emails.send({
                        from: 'Innova Code <certificates@mail.innova-code.dev>',
                        to: [student.email],
                        subject: certificate.type === 'APPROVAL' ? 'Tu certificado de aprobación 🥳' : 'Tu certificado de participación 🥳',
                        react: CreateCertificateEmail({ certificateId: data.id, type: certificate.type }),
                    });
                }

                return {
                    data: { ...data, emailSent: hasResendKey() },
                    error: null
                };

            } catch (error) {
                return handleServerFunctionError(error);
            }
        }
    );
