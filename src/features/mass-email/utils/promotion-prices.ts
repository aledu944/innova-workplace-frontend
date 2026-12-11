import type { Course } from "#/features/courses/entities/course.entity";
import type { Promotion } from "#/features/promotions/entities/promotion.entity";
import { discountedPrice, isValidOverride } from "#/features/promotions/utils/discounted-price";

import type { PromotionPrice } from "../entities/email-content.entity";
import type { PriceDisplay } from "../schemas/email-draft.schema";

export const isCourseInPromotion = (course: Pick<Course, "id">, promotion: Promotion) =>
    promotion.appliesToAll || promotion.courses.some((item) => item.courseId === course.id);

/**
 * Precios del curso con la promoción, con la misma regla que el backend:
 * el precio fijo del curso gana sobre el % si baja el precio normal.
 * Si el curso no está en la promoción devuelve el precio normal.
 */
export const resolvePromotionPrices = (
    course: Pick<Course, "id" | "priceBob" | "priceUsd">,
    promotion: Promotion,
    display: PriceDisplay,
): PromotionPrice[] => {
    const included = isCourseInPromotion(course, promotion);
    const override = promotion.courses.find((item) => item.courseId === course.id);

    const priceFor = (currency: "BOB" | "USD"): PromotionPrice => {
        const original = currency === "BOB" ? course.priceBob : course.priceUsd;
        const fixed = currency === "BOB" ? (override?.fixedBob ?? null) : (override?.fixedUsd ?? null);
        const percent = currency === "BOB" ? promotion.percentBob : promotion.percentUsd;

        if (!included) return { currency, original, final: original };
        if (fixed !== null && isValidOverride(fixed, original)) return { currency, original, final: fixed };
        return { currency, original, final: discountedPrice(original, percent, currency) };
    };

    const currencies: ("BOB" | "USD")[] = display === "BOTH" ? ["BOB", "USD"] : [display];
    // Una moneda sin precio de lista no se muestra (el curso no se vende en ella).
    return currencies.map(priceFor).filter((price) => price.original > 0);
};
