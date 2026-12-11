import { z } from "zod";

import { EMAIL_TEMPLATES, type EmailTemplateKey } from "../constants/email-templates";
import { emailDraftSchema, type EmailDraftValues } from "./email-draft.schema";
import { recipientFiltersFormSchema, type RecipientFiltersFormValues } from "./recipient-filters.schema";

/** Formulario completo de la página: a quién se envía y qué se envía. */
export const massEmailFormSchema = z.object({
    filters: recipientFiltersFormSchema,
    draft: emailDraftSchema,
});

export type MassEmailFormValues = z.infer<typeof massEmailFormSchema>;

export const EMPTY_RECIPIENT_FILTERS: RecipientFiltersFormValues = {
    audience: "ALL",
    courseIds: [],
    certificate: "ANY",
    enrolledFrom: "",
    enrolledTo: "",
    inactiveSince: "",
};

/** Textos por defecto de una plantilla; conserva los campos propios ya cargados (curso, clase...). */
export const draftFromTemplate = (key: EmailTemplateKey, current?: EmailDraftValues): EmailDraftValues => {
    const template = EMAIL_TEMPLATES[key];

    return {
        courseId: "",
        promotionId: "",
        priceDisplay: "BOTH",
        eventTitle: "",
        eventDate: "",
        eventUrl: "",
        eventDescription: "",
        deadline: "",
        surveyUrl: "",
        ...current,
        template: key,
        subject: template.subject,
        body: template.body,
        ctaLabel: template.ctaLabel,
        ctaUrl: template.ctaUrl,
    };
};

export const DEFAULT_MASS_EMAIL_VALUES: MassEmailFormValues = {
    filters: EMPTY_RECIPIENT_FILTERS,
    draft: draftFromTemplate("welcome"),
};
