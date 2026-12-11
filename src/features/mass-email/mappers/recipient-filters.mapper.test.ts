import { describe, expect, it } from "vitest";

import { EMPTY_RECIPIENT_FILTERS } from "../schemas/mass-email-form.schema";
import { recipientFiltersFormSchema } from "../schemas/recipient-filters.schema";
import { RecipientFiltersMapper } from "./recipient-filters.mapper";

const COURSE = "5b1c3d2e-1f4a-4b6c-8d9e-0a1b2c3d4e5f";

describe("RecipientFiltersMapper.fromFormValuesToQuery", () => {
    it("todos sin filtros: solo la audiencia", () => {
        expect(RecipientFiltersMapper.fromFormValuesToQuery(EMPTY_RECIPIENT_FILTERS)).toEqual({
            audience: "ALL",
            courseIds: undefined,
            certificate: undefined,
            enrolledFrom: undefined,
            enrolledTo: undefined,
            inactiveSince: undefined,
        });
    });

    it("por curso: envía cursos, certificado y el día completo del rango", () => {
        const query = RecipientFiltersMapper.fromFormValuesToQuery({
            ...EMPTY_RECIPIENT_FILTERS,
            audience: "COURSES",
            courseIds: [COURSE],
            certificate: "WITHOUT",
            enrolledFrom: "2026-01-01",
            enrolledTo: "2026-01-31",
        });

        expect(query.courseIds).toEqual([COURSE]);
        expect(query.certificate).toBe("WITHOUT");
        expect(new Date(query.enrolledFrom ?? "").getTime()).toBe(new Date("2026-01-01T00:00:00").getTime());
        expect(new Date(query.enrolledTo ?? "").getTime()).toBe(new Date("2026-01-31T23:59:59.999").getTime());
    });

    it("cursos elegidos no viajan si la audiencia ya no es por curso", () => {
        const query = RecipientFiltersMapper.fromFormValuesToQuery({
            ...EMPTY_RECIPIENT_FILTERS,
            audience: "INACTIVE",
            courseIds: [COURSE],
            inactiveSince: "2026-06-01",
        });
        expect(query.courseIds).toBeUndefined();
        expect(query.inactiveSince).toBeDefined();
    });

    it("sin inscripciones descarta todos los filtros de inscripción", () => {
        expect(
            RecipientFiltersMapper.fromFormValuesToQuery({
                ...EMPTY_RECIPIENT_FILTERS,
                audience: "NO_ENROLLMENTS",
                certificate: "WITH",
            }),
        ).toEqual({ audience: "NO_ENROLLMENTS" });
    });
});

describe("recipientFiltersFormSchema", () => {
    it("exige cursos para la audiencia por curso y fecha para inactivos", () => {
        const courses = recipientFiltersFormSchema.safeParse({ ...EMPTY_RECIPIENT_FILTERS, audience: "COURSES" });
        const inactive = recipientFiltersFormSchema.safeParse({ ...EMPTY_RECIPIENT_FILTERS, audience: "INACTIVE" });
        expect(courses.success).toBe(false);
        expect(inactive.success).toBe(false);
    });

    it("rechaza un rango de fechas invertido", () => {
        const result = recipientFiltersFormSchema.safeParse({
            ...EMPTY_RECIPIENT_FILTERS,
            enrolledFrom: "2026-02-01",
            enrolledTo: "2026-01-01",
        });
        expect(result.success).toBe(false);
    });
});
