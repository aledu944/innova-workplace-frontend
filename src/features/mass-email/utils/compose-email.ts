import type { EmailContent, EmailHighlight } from "../entities/email-content.entity";
import type { Recipient } from "../entities/recipient.entity";
import type { EmailComposition, EmailContext } from "../schemas/email-composition.schema";
import { formatDiscount, formatEmailDate, formatEmailDateTime, formatPriceList } from "./email-formatters";
import { portalLinks } from "./portal-links";
import { fillVariables, type EmailVariableValues } from "./template-variables";

/**
 * Curso con el que se personaliza el correo: el elegido en la plantilla o, si no hay,
 * la inscripción más reciente del estudiante que cumple el filtro.
 */
const resolveCourse = (context: EmailContext, recipient: Recipient) => {
    if (context.course) {
        const enrollment = recipient.courses.find((course) => course.id === context.course?.id);
        return {
            title: context.course.title,
            slug: context.course.slug,
            startDate: context.course.startDate,
            certificateId: enrollment?.certificateId ?? null,
        };
    }

    const [latest] = recipient.courses;
    if (!latest) return null;

    // Para el certificado, la inscripción más reciente que ya lo tenga.
    const certified = recipient.courses.find((course) => course.certificateId);
    return {
        title: latest.title,
        slug: latest.slug,
        startDate: latest.startDate.toISOString(),
        certificateId: certified?.certificateId ?? null,
    };
};

export const buildEmailVariables = (
    context: EmailContext,
    recipient: Recipient,
    portalUrl: string,
): EmailVariableValues => {
    const links = portalLinks(portalUrl);
    const course = resolveCourse(context, recipient);
    const { promotion, event } = context;

    return {
        nombre: recipient.name,
        apellido: recipient.lastName,
        nombre_completo: `${recipient.name} ${recipient.lastName}`.trim(),
        email: recipient.email,

        curso: course?.title,
        fecha_inicio: course ? formatEmailDate(course.startDate) : undefined,
        enlace_aula: course ? links.classroom(course.slug) : links.myCourses(),
        enlace_mis_cursos: links.myCourses(),
        enlace_curso: course ? links.course(course.slug) : links.catalog(),
        enlace_cursos: links.catalog(),
        enlace_certificado: course?.certificateId ? links.certificate(course.certificateId) : undefined,

        promocion: promotion?.name,
        descuento: promotion ? formatDiscount(promotion.prices) : undefined,
        precio_normal: promotion ? formatPriceList(promotion.prices, "original") : undefined,
        precio_promo: promotion ? formatPriceList(promotion.prices, "final") : undefined,
        fin_promo: promotion ? formatEmailDate(promotion.endsAt) : undefined,

        evento: event?.title,
        fecha_evento: event ? formatEmailDateTime(event.startsAt) : undefined,
        enlace_evento: event?.url,
        descripcion_evento: event?.description,

        fecha_cierre: context.deadline ? formatEmailDate(context.deadline) : undefined,
        enlace_encuesta: context.surveyUrl ?? undefined,
    };
};

const buildHighlight = (composition: EmailComposition, variables: EmailVariableValues): EmailHighlight | null => {
    const { promotion, event } = composition.context;

    if (composition.template === "promotion" && promotion && promotion.prices.length) {
        return {
            kind: "price",
            badge: promotion.badge || `${variables.descuento ?? ""} de descuento`.trim(),
            courseTitle: variables.curso ?? "",
            prices: promotion.prices,
            endsAt: variables.fin_promo ?? "",
        };
    }

    if (composition.template === "webinar" && event) {
        return { kind: "event", title: event.title, when: variables.fecha_evento ?? "" };
    }

    return null;
};

/** Primera línea de texto del cuerpo, sin markdown, como texto de vista previa del correo. */
export const toPreheader = (markdown: string) => {
    const line = markdown
        .split("\n")
        .map((text) => text.trim())
        .find((text) => text && !text.startsWith("#"));

    return (line ?? "")
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[*_~`>]/g, "")
        .slice(0, 140);
};

/** Correo final de un destinatario: variables reemplazadas, botón y bloque destacado. */
export const composeEmail = (composition: EmailComposition, recipient: Recipient, portalUrl: string): EmailContent => {
    const variables = buildEmailVariables(composition.context, recipient, portalUrl);
    const bodyMarkdown = fillVariables(composition.body, variables, { escape: true });
    const ctaUrl = fillVariables(composition.ctaUrl, variables).trim();
    const ctaLabel = fillVariables(composition.ctaLabel, variables).trim();

    return {
        subject: fillVariables(composition.subject, variables).replace(/\s+/g, " ").trim(),
        preheader: toPreheader(fillVariables(composition.body, variables)),
        bodyMarkdown,
        // Sin enlace resuelto (p. ej. estudiante sin certificado) no se dibuja el botón.
        cta: ctaLabel && /^https?:\/\//.test(ctaUrl) ? { label: ctaLabel, url: ctaUrl } : null,
        highlight: buildHighlight(composition, variables),
    };
};
