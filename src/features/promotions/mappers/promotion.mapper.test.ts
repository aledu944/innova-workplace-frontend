import { describe, expect, it } from "vitest";

import type { PromotionFormValues } from "../schema";
import { discountedPrice } from "../utils/discounted-price";
import { PromotionMapper } from "./promotion.mapper";

const base: PromotionFormValues = {
    name: "Black Friday",
    badgeText: "",
    startsAt: "2026-11-20T00:00",
    endsAt: "2026-11-30T23:59",
    percentBob: 40,
    percentUsd: 34,
    scope: "all",
    showBanner: true,
    selectedCourseIds: [],
    overrides: [],
};

describe("PromotionMapper.fromFormValuesToPayload", () => {
    it("todos los cursos sin ajustes no envía cursos", () => {
        const payload = PromotionMapper.fromFormValuesToPayload(base);
        expect(payload.appliesToAll).toBe(true);
        expect(payload.courses).toEqual([]);
    });

    it("todos los cursos solo envía los que tienen precio especial", () => {
        const payload = PromotionMapper.fromFormValuesToPayload({
            ...base,
            overrides: [{ courseId: "c1", bob: 199, usd: null }],
        });
        expect(payload.courses).toEqual([{ courseId: "c1", currency: "BOB", fixedAmount: 199 }]);
    });

    it("cursos elegidos envía cada curso marcado y su precio especial", () => {
        const payload = PromotionMapper.fromFormValuesToPayload({
            ...base,
            scope: "selected",
            selectedCourseIds: ["c1", "c2"],
            overrides: [
                { courseId: "c2", bob: 200, usd: 30 },
                { courseId: "c3", bob: 100, usd: null },
            ],
        });
        expect(payload.appliesToAll).toBe(false);
        expect(payload.courses).toEqual([
            { courseId: "c1" },
            { courseId: "c2", currency: "BOB", fixedAmount: 200 },
            { courseId: "c2", currency: "USD", fixedAmount: 30 },
        ]);
    });

    it("ida y vuelta conserva alcance y ajustes", () => {
        const values = PromotionMapper.fromEntityToFormValues({
            id: "p1",
            name: "X",
            badgeText: "",
            startsAt: new Date(),
            endsAt: new Date(),
            isActive: false,
            appliesToAll: false,
            showBanner: true,
            percentBob: 40,
            percentUsd: 34,
            courses: [
                { courseId: "c1", title: "A", fixedBob: null, fixedUsd: null },
                { courseId: "c2", title: "B", fixedBob: 150, fixedUsd: null },
            ],
        });
        expect(values.scope).toBe("selected");
        expect(values.selectedCourseIds).toEqual(["c1", "c2"]);
        expect(values.overrides).toEqual([{ courseId: "c2", bob: 150, usd: null }]);
    });
});

describe("discountedPrice", () => {
    it("redondea igual que el backend", () => {
        expect(discountedPrice(350, 40, "BOB")).toBe(210);
        expect(discountedPrice(45, 34, "USD")).toBe(29.7);
        expect(discountedPrice(350, Number.NaN, "BOB")).toBe(350);
    });
});
