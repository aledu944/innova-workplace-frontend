export interface PriceQuote {
    currency: "BOB" | "USD";
    listPrice: number;
    current: { finalAmount: number; promotionId: string | null };
    promotions: {
        id: string;
        name: string;
        badgeText: string | null;
        isLive: boolean;
        finalAmount: number;
    }[];
}
