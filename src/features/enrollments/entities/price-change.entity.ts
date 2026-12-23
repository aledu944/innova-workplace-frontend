export interface PaymentSnapshot {
    currency: "BOB" | "USD";
    finalPrice: number;
    paymentMethod: string;
}

export interface PriceChange {
    id: string;
    changedBy: string;
    createdAt: Date;
    previous: PaymentSnapshot;
    next: PaymentSnapshot;
}
