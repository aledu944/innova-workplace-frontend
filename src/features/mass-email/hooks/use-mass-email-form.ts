import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { EMAIL_TEMPLATES, type EmailTemplateKey } from "../constants/email-templates";
import {
    DEFAULT_MASS_EMAIL_VALUES,
    draftFromTemplate,
    massEmailFormSchema,
    type MassEmailFormValues,
} from "../schemas/mass-email-form.schema";

/** Formulario de la página y el cambio de plantilla (con deshacer, porque reemplaza el contenido). */
export const useMassEmailForm = () => {
    const form = useForm<MassEmailFormValues>({
        resolver: zodResolver(massEmailFormSchema),
        defaultValues: DEFAULT_MASS_EMAIL_VALUES,
        mode: "onTouched",
    });

    const selectTemplate = (key: EmailTemplateKey) => {
        const previous = form.getValues("draft");
        if (previous.template === key) return;

        const defaults = EMAIL_TEMPLATES[previous.template];
        const edited = previous.subject !== defaults.subject || previous.body !== defaults.body;

        form.setValue("draft", draftFromTemplate(key, previous), { shouldDirty: true });
        form.clearErrors("draft");

        if (edited) {
            toast(`Plantilla «${EMAIL_TEMPLATES[key].label}» aplicada`, {
                description: "Se reemplazaron el asunto y el contenido.",
                action: { label: "Deshacer", onClick: () => form.setValue("draft", previous, { shouldDirty: true }) },
            });
        }
    };

    return { form, selectTemplate };
};
