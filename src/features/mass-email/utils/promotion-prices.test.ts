import { describe, expect, it } from "vitest";

import type { Promotion } from "#/features/promotions/entities/promotion.entity";

import { resolvePromotionPrices } from "./promotion-prices";

const course = { id: "c1", priceBob: 420, priceUsd: 60 };

const promotion = (over: Partial<Promotion> = {}): Promotion => ({
    id: "p1",
    name: "Fin de año",
    badgeText: "",
    startsAt: new Date("2026-12-01T00:00:00Z"),
    endsAt: new Date("2026-12-31T00:00:00Z"),
    isActive: true,
    appliesToAll: true,
    showBanner: true,
    percentBob: 50,
    percentUsd: 40,
    courses: [],
    ...over,
});

describe("resolvePromotionPrices", () => {
    it("aplica el % de cada moneda con el redondeo del backend", () => {
        expect(resolvePromotionPrices(course, promotion(), "BOTH")).toEqual([
            { currency: "BOB", original: 420, final: 210 },
            { currency: "USD", original: 60, final: 36 },
        ]);
    });

    it("el precio fijo gana sobre el % si baja el precio normal", () => {
        const promo = promotion({ courses: [{ courseId: "c1", title: "", fixedBob: null, fixedUsd: 19.99 }] });
        expect(resolvePromotionPrices(course, promo, "USD")).toEqual([{ currency: "USD", original: 60, final: 19.99 }]);
    });

    it("ignora un precio fijo que no baja el precio normal", () => {
        const promo = promotion({ courses: [{ courseId: "c1", title: "", fixedBob: 500, fixedUsd: null }] });
        expect(resolvePromotionPrices(course, promo, "BOB")).toEqual([{ currency: "BOB", original: 420, final: 210 }]);
    });

    it("si el curso no está en la promoción devuelve el precio normal", () => {
        const promo = promotion({ appliesToAll: false, courses: [{ courseId: "otro", title: "", fixedBob: null, fixedUsd: null }] });
        expect(resolvePromotionPrices(course, promo, "BOB")).toEqual([{ currency: "BOB", original: 420, final: 420 }]);
    });

    it("omite monedas sin precio de lista", () => {
        expect(resolvePromotionPrices({ ...course, priceUsd: 0 }, promotion(), "BOTH")).toHaveLength(1);
    });
});
