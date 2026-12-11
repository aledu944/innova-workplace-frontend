import { useDeferredValue, useEffect, useState } from "react";
import { render } from "@react-email/render";

import type { Recipient } from "../entities/recipient.entity";
import type { EmailComposition } from "../schemas/email-composition.schema";
import { MassEmailTemplate } from "../template/mass-email.template";
import { composeEmail } from "../utils/compose-email";
import { findUnknownVariables } from "../utils/template-variables";

/**
 * Renderiza en el navegador el mismo HTML que se enviará (react-email),
 * personalizado para el destinatario elegido en la vista previa.
 */
export const useEmailPreview = (composition: EmailComposition, recipient: Recipient, portalUrl: string) => {
    const deferredComposition = useDeferredValue(composition);
    const [html, setHtml] = useState("");

    const content = composeEmail(deferredComposition, recipient, portalUrl);

    const contentKey = JSON.stringify(content);

    useEffect(() => {
        let cancelled = false;
        render(MassEmailTemplate({ content }))
            .then((result) => {
                if (!cancelled) setHtml(result);
            })
            .catch((error: unknown) => console.error("[vista previa] no se pudo renderizar el correo", error));
        return () => {
            cancelled = true;
        };
        // `content` es un objeto nuevo en cada render: `contentKey` es su identidad real.
    }, [contentKey]);

    const unknownVariables = [
        ...new Set([composition.subject, composition.body, composition.ctaLabel, composition.ctaUrl].flatMap(findUnknownVariables)),
    ];

    return { html, subject: content.subject, hasButton: content.cta !== null, unknownVariables };
};
