import type { Promotion } from "../entities/promotion.entity";
import type { PromotionFormValues, PromotionPayload } from "../schema";
import type { PromotionResponse } from "../types/promotion-response.interface";

/** Valor para `<input type="datetime-local">` en la zona horaria del navegador. */
export const toDateTimeLocalValue = (date: Date) => {
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 16);
};

export class PromotionMapper {
    static fromResponseToEntity(response: PromotionResponse): Promotion {
        const rate = (currency: "BOB" | "USD") => response.rates.find((r) => r.currency === currency)?.percentOff ?? 0;

        // El backend guarda una fila por (curso, moneda): se agrupan por curso.
        const byCourse = new Map<string, Promotion["courses"][number]>();
        for (const row of response.courses) {
            const entry = byCourse.get(row.courseId) ?? {
                courseId: row.courseId,
                title: row.course.title,
                fixedBob: null,
                fixedUsd: null,
            };
            if (row.currency === "BOB" && row.fixedAmount !== null) entry.fixedBob = Number(row.fixedAmount);
            if (row.currency === "USD" && row.fixedAmount !== null) entry.fixedUsd = Number(row.fixedAmount);
            byCourse.set(row.courseId, entry);
        }

        return {
            id: response.id,
            name: response.name,
            badgeText: response.badgeText ?? "",
            startsAt: new Date(response.startsAt),
            endsAt: new Date(response.endsAt),
            isActive: response.isActive,
            appliesToAll: response.appliesToAll,
            showBanner: response.showBanner,
            percentBob: rate("BOB"),
            percentUsd: rate("USD"),
            courses: [...byCourse.values()],
        };
    }

    static fromEntityToFormValues(promotion: Promotion): PromotionFormValues {
        return {
            id: promotion.id,
            name: promotion.name,
            badgeText: promotion.badgeText,
            startsAt: toDateTimeLocalValue(promotion.startsAt),
            endsAt: toDateTimeLocalValue(promotion.endsAt),
            percentBob: promotion.percentBob,
            percentUsd: promotion.percentUsd,
            scope: promotion.appliesToAll ? "all" : "selected",
            showBanner: promotion.showBanner,
            selectedCourseIds: promotion.appliesToAll ? [] : promotion.courses.map((course) => course.courseId),
            overrides: promotion.courses
                .filter((course) => course.fixedBob !== null || course.fixedUsd !== null)
                .map((course) => ({ courseId: course.courseId, bob: course.fixedBob, usd: course.fixedUsd })),
        };
    }

    static fromFormValuesToPayload(values: PromotionFormValues): PromotionPayload {
        const appliesToAll = values.scope === "all";
        const overrideFor = (courseId: string) => values.overrides.find((override) => override.courseId === courseId);

        const toRows = (courseId: string, includeWithoutOverride: boolean): PromotionPayload["courses"] => {
            const override = overrideFor(courseId);
            const rows: PromotionPayload["courses"] = [];
            if (override?.bob != null) rows.push({ courseId, currency: "BOB", fixedAmount: override.bob });
            if (override?.usd != null) rows.push({ courseId, currency: "USD", fixedAmount: override.usd });
            // Sin precio especial: el curso solo queda incluido (usa el %).
            if (!rows.length && includeWithoutOverride) rows.push({ courseId });
            return rows;
        };

        // "Todos": solo viajan los cursos con precio especial. "Elegidos": viajan todos los marcados.
        const courses = appliesToAll
            ? values.overrides.flatMap((override) => toRows(override.courseId, false))
            : values.selectedCourseIds.flatMap((courseId) => toRows(courseId, true));

        return {
            name: values.name,
            badgeText: values.badgeText || undefined,
            startsAt: new Date(values.startsAt).toISOString(),
            endsAt: new Date(values.endsAt).toISOString(),
            appliesToAll,
            showBanner: values.showBanner,
            rates: [
                { currency: "BOB", percentOff: values.percentBob },
                { currency: "USD", percentOff: values.percentUsd },
            ],
            courses,
        };
    }
}
