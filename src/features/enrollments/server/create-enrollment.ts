import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { handleServerFunctionError } from "#/shared/helpers";
import { enrollmentCreateSchema } from "../schema";
import { sendEnrollmentWelcome } from "#/features/mass-email/server/send-enrollment-welcome.server";
import type { CreatedEnrollmentResponse } from "#/features/mass-email/types/created-enrollment-response.interface";


export const createEnrollment = createServerFn({ method: 'POST' })
    .validator(enrollmentCreateSchema)
    .handler(
        async ({ data: enrollment }) => {

            try {
                const { data } = await apiClient.post<CreatedEnrollmentResponse>('/enrollments', enrollment);

                // Correo de bienvenida con el enlace al aula. Si falla solo se registra en el log.
                await sendEnrollmentWelcome(data);
    
                return {
                    error: null,
                    data,
                };
                
            } catch (error) {
                return handleServerFunctionError(error);
            }

        }
    );
