export type PromotionCurrency = "BOB" | "USD";

/** Mismo redondeo que el backend (`src/pricing/pricing.ts`): Bs a entero, USD a 2 decimales. */
export const roundForCurrency = (value: number, currency: PromotionCurrency) =>
    currency === "BOB" ? Math.round(value) : Math.round(value * 100) / 100;

/** Precio final aplicando el % sobre el precio normal del curso. Sin % válido devuelve el normal. */
export const discountedPrice = (amount: number, percentOff: number, currency: PromotionCurrency) => {
    if (!Number.isFinite(percentOff) || percentOff <= 0 || percentOff >= 100) return amount;
    return roundForCurrency(amount * (1 - percentOff / 100), currency);
};

/** Un precio especial solo vale si baja el precio normal (si no, el backend lo ignora). */
export const isValidOverride = (override: number | null, amount: number) => override === null || override < amount;
