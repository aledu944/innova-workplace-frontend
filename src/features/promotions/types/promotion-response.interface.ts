import type { PaginatedResponse } from "#/shared/types/pagination";

export interface PromotionResponse {
    id: string;
    name: string;
    badgeText: string | null;
    startsAt: string | Date;
    endsAt: string | Date;
    isActive: boolean;
    appliesToAll: boolean;
    showBanner: boolean;
    rates: { currency: "BOB" | "USD"; percentOff: number }[];
    courses: {
        courseId: string;
        currency: "BOB" | "USD" | null;
        fixedAmount: string | null;
        course: { id: string; title: string; slug: string };
    }[];
}

export type GetPromotionsResponse = PaginatedResponse<PromotionResponse, "promotions">;
