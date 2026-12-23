import type { PaymentFieldsValues } from "../schema";

/** Del formulario al cuerpo que espera la API: solo viaja lo que el modo elegido usa. */
export const toPaymentPayload = ({ paymentMethod, currency, priceMode, promotionId, finalPrice, priceNote }: PaymentFieldsValues) => {
    const base = { paymentMethod, currency };

    switch (priceMode) {
        case "KEEP":
            return base;
        case "AUTO":
            return { ...base, priceMode };
        case "PROMOTION":
            return { ...base, priceMode, promotionId };
        case "MANUAL":
            return {
                ...base,
                priceMode,
                finalPrice: Number(finalPrice.replace(",", ".")),
                promotionId: promotionId || undefined,
                priceNote: priceNote.trim() || undefined,
            };
    }
};
