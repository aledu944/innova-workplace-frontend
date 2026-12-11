import { EMAIL_TEMPLATES } from "../constants/email-templates";
import type { CreatedEnrollmentResponse } from "../types/created-enrollment-response.interface";
import { composeEmail } from "../utils/compose-email";
import { sendEmail } from "./mailer.server";
import { getMassEmailConfig } from "./mass-email-config.server";

/**
 * Bienvenida automática al registrar una inscripción, con la plantilla "welcome".
 * Nunca lanza: un fallo del correo no debe romper la inscripción, solo se registra.
 */
export const sendEnrollmentWelcome = async (enrollment: CreatedEnrollmentResponse) => {
    const { student, course } = enrollment;

    if (!student || !course) {
        console.warn(`[bienvenida] la inscripción ${enrollment.id} no trae estudiante o curso; no se envía el correo.`);
        return;
    }

    try {
        const template = EMAIL_TEMPLATES.welcome;
        const content = composeEmail(
            {
                template: "welcome",
                subject: template.subject,
                body: template.body,
                ctaLabel: template.ctaLabel,
                ctaUrl: template.ctaUrl,
                context: {
                    course: { id: course.id, title: course.title, slug: course.slug, startDate: course.startDate },
                    promotion: null,
                    event: null,
                    deadline: null,
                    surveyUrl: null,
                },
            },
            { id: student.id, name: student.name, lastName: student.lastName, email: student.email, courses: [] },
            getMassEmailConfig().portalUrl,
        );

        await sendEmail({ to: student.email, content });
    } catch (error) {
        console.error(`[bienvenida] no se pudo enviar el correo de la inscripción ${enrollment.id}:`, error);
    }
};
