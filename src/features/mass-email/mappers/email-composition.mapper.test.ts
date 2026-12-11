import { describe, expect, it } from "vitest";

import type { Course } from "#/features/courses/entities/course.entity";
import type { Promotion } from "#/features/promotions/entities/promotion.entity";

import { draftFromTemplate } from "../schemas/mass-email-form.schema";
import { emailDraftSchema } from "../schemas/email-draft.schema";
import { EmailCompositionMapper } from "./email-composition.mapper";

const course = {
    id: "c1",
    title: "Full Stack",
    slug: "full-stack",
    startDate: new Date("2027-01-15T23:00:00.000Z"),
    priceBob: 420,
    priceUsd: 60,
} as Course;

const promotion: Promotion = {
    id: "p1",
    name: "Fin de año",
    badgeText: "FIN DE AÑO",
    startsAt: new Date("2026-12-01T00:00:00Z"),
    endsAt: new Date("2026-12-31T00:00:00Z"),
    isActive: true,
    appliesToAll: true,
    showBanner: true,
    percentBob: 50,
    percentUsd: 40,
    courses: [],
};

describe("EmailCompositionMapper.fromDraft", () => {
    it("promoción: resuelve precios según la moneda elegida", () => {
        const draft = { ...draftFromTemplate("promotion"), courseId: "c1", promotionId: "p1", priceDisplay: "BOB" as const };
        const composition = EmailCompositionMapper.fromDraft(draft, { course, promotion });

        expect(composition.context.course?.slug).toBe("full-stack");
        expect(composition.context.promotion).toEqual({
            name: "Fin de año",
            badge: "FIN DE AÑO",
            endsAt: "2026-12-31T00:00:00.000Z",
            prices: [{ currency: "BOB", original: 420, final: 210 }],
        });
    });

    it("no arrastra campos que la plantilla no usa", () => {
        const draft = {
            ...draftFromTemplate("reactivation"),
            courseId: "c1",
            eventTitle: "Clase vieja",
            eventDate: "2027-01-01T19:00",
            surveyUrl: "https://forms.example.com",
        };
        const composition = EmailCompositionMapper.fromDraft(draft, { course, promotion });

        expect(composition.context).toEqual({ course: null, promotion: null, event: null, deadline: null, surveyUrl: null });
    });

    it("webinar: convierte la fecha local a ISO", () => {
        const draft = {
            ...draftFromTemplate("webinar"),
            eventTitle: "Intro a IA",
            eventDate: "2027-01-20T19:00",
            eventUrl: "https://meet.example.com/abc",
        };
        const { context } = EmailCompositionMapper.fromDraft(draft, { course: null, promotion: null });
        expect(context.event?.startsAt).toBe(new Date("2027-01-20T19:00").toISOString());
    });
});

describe("emailDraftSchema", () => {
    it("pide los campos obligatorios de cada plantilla", () => {
        const result = emailDraftSchema.safeParse(draftFromTemplate("promotion"));
        expect(result.success).toBe(false);
        const paths = result.error?.issues.map((issue) => issue.path.join("."));
        expect(paths).toEqual(expect.arrayContaining(["courseId", "promotionId"]));
    });

    it("acepta variables como enlace del botón y rechaza enlaces inválidos", () => {
        expect(emailDraftSchema.safeParse(draftFromTemplate("welcome")).success).toBe(true);
        const invalid = emailDraftSchema.safeParse({ ...draftFromTemplate("free"), subject: "Hola", ctaLabel: "Ir", ctaUrl: "javascript:alert(1)" });
        expect(invalid.success).toBe(false);
    });
});
