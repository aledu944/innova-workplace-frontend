import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";

import { AUDIENCE_OPTIONS, CERTIFICATE_OPTIONS } from "../constants/audiences";
import { EMAIL_TEMPLATES } from "../constants/email-templates";
import type { Recipient } from "../entities/recipient.entity";
import { EmailCompositionMapper } from "../mappers/email-composition.mapper";
import { RecipientFiltersMapper } from "../mappers/recipient-filters.mapper";
import { useEmailSources } from "./use-email-sources";
import { useMassEmailForm } from "./use-mass-email-form";
import { useRecipientsCount } from "./use-recipients-count";
import { useSendMassEmail } from "./use-send-mass-email";

/** Destinatario ficticio para la vista previa mientras no hay estudiantes que cumplan el filtro. */
const EXAMPLE_RECIPIENT: Recipient = {
    id: "ejemplo",
    name: "Ana",
    lastName: "Pérez",
    email: "ana.perez@ejemplo.com",
    courses: [],
};

/** Orquesta la página: formulario, conteo, datos de plantillas, vista previa y envío. */
export const useMassEmailComposer = () => {
    const { form, selectTemplate } = useMassEmailForm();
    const filters = useWatch({ control: form.control, name: "filters" });
    const draft = useWatch({ control: form.control, name: "draft" });

    const recipients = useRecipientsCount(filters);
    const sources = useEmailSources();
    const sender = useSendMassEmail();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [previewIndex, setPreviewIndex] = useState(0);

    const composition = useMemo(
        () =>
            EmailCompositionMapper.fromDraft(draft, {
                course: sources.findCourse(draft.courseId),
                promotion: sources.findPromotion(draft.promotionId),
            }),
        [draft, sources],
    );

    const previewRecipients = recipients.sample.length ? recipients.sample : [EXAMPLE_RECIPIENT];
    const template = EMAIL_TEMPLATES[draft.template];
    const suggestion = template.suggestedAudience;
    const isSuggestionApplied =
        !suggestion ||
        ((!suggestion.audience || suggestion.audience === filters.audience) &&
            (!suggestion.certificate || suggestion.certificate === filters.certificate));

    const audienceLabel = [
        AUDIENCE_OPTIONS[filters.audience].label,
        filters.audience !== "NO_ENROLLMENTS" && filters.certificate !== "ANY" ? CERTIFICATE_OPTIONS[filters.certificate].toLowerCase() : null,
    ]
        .filter(Boolean)
        .join(", ");

    const applySuggestedAudience = () => {
        if (!suggestion) return;
        if (suggestion.audience) form.setValue("filters.audience", suggestion.audience, { shouldDirty: true });
        if (suggestion.certificate) form.setValue("filters.certificate", suggestion.certificate, { shouldDirty: true });
    };

    const requestSend = form.handleSubmit(
        () => {
            if (!recipients.total) {
                toast.error("No hay destinatarios con estos filtros.");
                return;
            }
            sender.reset();
            setIsDialogOpen(true);
        },
        () => toast.error("Revisa los campos marcados antes de enviar."),
    );

    const confirmSend = () => {
        const { filters: currentFilters, draft: currentDraft } = form.getValues();
        void sender.start({
            filters: RecipientFiltersMapper.fromFormValuesToQuery(currentFilters),
            composition: EmailCompositionMapper.fromDraft(currentDraft, {
                course: sources.findCourse(currentDraft.courseId),
                promotion: sources.findPromotion(currentDraft.promotionId),
            }),
            total: recipients.total ?? 0,
        });
    };

    return {
        form,
        selectTemplate,
        template,
        sources,
        recipients,
        composition,
        audienceLabel,
        suggestion: isSuggestionApplied ? null : suggestion,
        applySuggestedAudience,
        preview: {
            recipients: previewRecipients,
            index: Math.min(previewIndex, previewRecipients.length - 1),
            setIndex: setPreviewIndex,
            isExample: !recipients.sample.length,
        },
        send: {
            state: sender.state,
            isDialogOpen,
            onDialogOpenChange: setIsDialogOpen,
            requestSend,
            confirmSend,
            cancel: sender.cancel,
        },
    };
};
