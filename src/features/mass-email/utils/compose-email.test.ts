import { describe, expect, it } from "vitest";

import { EMAIL_TEMPLATES } from "../constants/email-templates";
import type { Recipient } from "../entities/recipient.entity";
import type { EmailComposition, EmailContext } from "../schemas/email-composition.schema";
import { buildEmailVariables, composeEmail, toPreheader } from "./compose-email";

const PORTAL = "https://portal.test/";

const recipient: Recipient = {
    id: "s1",
    name: "Ana",
    lastName: "Pérez",
    email: "ana@example.com",
    courses: [
        {
            id: "c2",
            title: "Automatizaciones con n8n",
            slug: "automatizaciones-n8n",
            startDate: new Date("2027-02-01T23:00:00.000Z"),
            enrolledAt: new Date("2026-12-01T00:00:00.000Z"),
            certificateId: null,
        },
        {
            id: "c1",
            title: "Full Stack",
            slug: "full-stack",
            startDate: new Date("2027-01-15T23:00:00.000Z"),
            enrolledAt: new Date("2026-10-01T00:00:00.000Z"),
            certificateId: "cert-1",
        },
    ],
};

const emptyContext: EmailContext = { course: null, promotion: null, event: null, deadline: null, surveyUrl: null };

const fromTemplate = (key: keyof typeof EMAIL_TEMPLATES, context: Partial<EmailContext> = {}): EmailComposition => {
    const template = EMAIL_TEMPLATES[key];
    return {
        template: key,
        subject: template.subject,
        body: template.body,
        ctaLabel: template.ctaLabel,
        ctaUrl: template.ctaUrl,
        context: { ...emptyContext, ...context },
    };
};

describe("buildEmailVariables", () => {
    it("sin curso en la plantilla usa la inscripción más reciente del estudiante", () => {
        const variables = buildEmailVariables(emptyContext, recipient, PORTAL);
        expect(variables.curso).toBe("Automatizaciones con n8n");
        expect(variables.enlace_aula).toBe("https://portal.test/aula/automatizaciones-n8n");
        expect(variables.enlace_curso).toBe("https://portal.test/cursos/automatizaciones-n8n");
        // El certificado sale de la inscripción que sí lo tiene.
        expect(variables.enlace_certificado).toBe("https://portal.test/estudiantes/certificates/cert-1");
    });

    it("el curso elegido en la plantilla gana sobre las inscripciones", () => {
        const context: EmailContext = {
            ...emptyContext,
            course: { id: "c1", title: "Full Stack", slug: "full-stack", startDate: "2027-01-15T23:00:00.000Z" },
        };
        const variables = buildEmailVariables(context, recipient, PORTAL);
        expect(variables.curso).toBe("Full Stack");
        expect(variables.fecha_inicio).toBe("15 de enero de 2027");
        expect(variables.enlace_certificado).toBe("https://portal.test/estudiantes/certificates/cert-1");
    });

    it("sin inscripciones enlaza al aula general y al catálogo", () => {
        const variables = buildEmailVariables(emptyContext, { ...recipient, courses: [] }, PORTAL);
        expect(variables.curso).toBeUndefined();
        expect(variables.enlace_aula).toBe("https://portal.test/aula");
        expect(variables.enlace_curso).toBe("https://portal.test/cursos");
    });
});

describe("composeEmail", () => {
    it("bienvenida: personaliza asunto, cuerpo y botón al aula", () => {
        const content = composeEmail(
            fromTemplate("welcome", {
                course: { id: "c1", title: "Full Stack", slug: "full-stack", startDate: "2027-01-15T23:00:00.000Z" },
            }),
            recipient,
            PORTAL,
        );

        expect(content.subject).toBe("¡Bienvenido a Full Stack, Ana!");
        expect(content.bodyMarkdown).toContain("# ¡Hola Ana, ya eres parte de Full Stack!");
        expect(content.bodyMarkdown).toContain("15 de enero de 2027");
        expect(content.cta).toEqual({ label: "Entrar al aula", url: "https://portal.test/aula/full-stack" });
        expect(content.highlight).toBeNull();
    });

    it("promoción: arma el bloque de precios y el descuento", () => {
        const content = composeEmail(
            fromTemplate("promotion", {
                course: { id: "c1", title: "Full Stack", slug: "full-stack", startDate: "2027-01-15T23:00:00.000Z" },
                promotion: {
                    name: "Fin de año",
                    badge: "",
                    endsAt: "2026-12-31T23:00:00.000Z",
                    prices: [
                        { currency: "BOB", original: 420, final: 210 },
                        { currency: "USD", original: 60, final: 36 },
                    ],
                },
            }),
            recipient,
            PORTAL,
        );

        expect(content.subject).toBe("hasta 50% de descuento en Full Stack");
        expect(content.highlight).toMatchObject({ kind: "price", badge: "hasta 50% de descuento", courseTitle: "Full Stack" });
        expect(content.cta?.url).toBe("https://portal.test/cursos/full-stack");
    });

    it("webinar: bloque de evento con la hora de Bolivia", () => {
        const content = composeEmail(
            fromTemplate("webinar", {
                event: {
                    title: "Intro a IA",
                    startsAt: "2027-01-20T23:00:00.000Z",
                    url: "https://meet.example.com/abc",
                    description: "Una hora práctica.",
                },
            }),
            recipient,
            PORTAL,
        );

        expect(content.highlight).toEqual({
            kind: "event",
            title: "Intro a IA",
            when: "miércoles, 20 de enero, 19:00 (hora de Bolivia)",
        });
        expect(content.cta).toEqual({ label: "Unirme a la clase", url: "https://meet.example.com/abc" });
    });

    it("sin enlace resuelto no dibuja el botón", () => {
        const content = composeEmail(fromTemplate("certificate"), { ...recipient, courses: [] }, PORTAL);
        expect(content.cta).toBeNull();
    });

    it("escapa HTML del nombre en el cuerpo, no en el asunto", () => {
        const content = composeEmail(fromTemplate("reactivation"), { ...recipient, name: "<b>Ana</b>" }, PORTAL);
        expect(content.subject).toBe("<b>Ana</b>, tenemos cursos nuevos para ti");
        expect(content.bodyMarkdown).toContain("&lt;b&gt;Ana&lt;/b&gt;");
    });
});

describe("toPreheader", () => {
    it("toma la primera línea que no es título y quita el markdown", () => {
        expect(toPreheader("# Título\n\nHola **Ana**, mira [esto](https://x.y).")).toBe("Hola Ana, mira esto.");
    });
});
