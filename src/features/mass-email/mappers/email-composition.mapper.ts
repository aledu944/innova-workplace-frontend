import type { Course } from "#/features/courses/entities/course.entity";
import type { Promotion } from "#/features/promotions/entities/promotion.entity";

import { EMAIL_TEMPLATES } from "../constants/email-templates";
import type { EmailComposition, EmailContext } from "../schemas/email-composition.schema";
import type { EmailDraftValues } from "../schemas/email-draft.schema";
import { resolvePromotionPrices } from "../utils/promotion-prices";

interface DraftSources {
    course: Course | null;
    promotion: Promotion | null;
}

/** `datetime-local` / `date` del navegador → ISO; vacío o inválido → null. */
const toIso = (value: string) => {
    if (!value) return null;
    const date = new Date(value.length === 10 ? `${value}T23:59:59` : value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

export class EmailCompositionMapper {
    /**
     * Borrador del editor → correo a enviar. Solo se incluye en el contexto lo que
     * la plantilla usa, así un campo oculto de otra plantilla no se cuela.
     */
    static fromDraft(draft: EmailDraftValues, { course, promotion }: DraftSources): EmailComposition {
        const fields = EMAIL_TEMPLATES[draft.template].fields;
        const eventStartsAt = toIso(draft.eventDate);

        const context: EmailContext = {
            course:
                fields.includes("course") && course
                    ? { id: course.id, title: course.title, slug: course.slug, startDate: course.startDate.toISOString() }
                    : null,
            promotion:
                fields.includes("promotion") && promotion && course
                    ? {
                          name: promotion.name,
                          badge: promotion.badgeText,
                          endsAt: promotion.endsAt.toISOString(),
                          prices: resolvePromotionPrices(course, promotion, draft.priceDisplay),
                      }
                    : null,
            event:
                fields.includes("event") && draft.eventTitle && eventStartsAt
                    ? {
                          title: draft.eventTitle,
                          startsAt: eventStartsAt,
                          url: draft.eventUrl,
                          description: draft.eventDescription,
                      }
                    : null,
            deadline: fields.includes("deadline") ? toIso(draft.deadline) : null,
            surveyUrl: fields.includes("survey") && draft.surveyUrl ? draft.surveyUrl : null,
        };

        return {
            template: draft.template,
            subject: draft.subject,
            body: draft.body,
            ctaLabel: draft.ctaLabel,
            ctaUrl: draft.ctaUrl,
            context,
        };
    }
}
