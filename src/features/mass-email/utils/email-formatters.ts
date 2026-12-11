import { formatCurrency } from "#/shared/helpers/format-currency";

import { EMAIL_TIME_ZONE } from "../constants/email-variables";
import type { PromotionPrice } from "../entities/email-content.entity";

/** "15 de enero de 2027" en hora de Bolivia (igual en el servidor y en el navegador). */
export const formatEmailDate = (iso: string) =>
    new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", year: "numeric", timeZone: EMAIL_TIME_ZONE }).format(
        new Date(iso),
    );

/** "viernes, 15 de enero, 19:00 (hora de Bolivia)" */
export const formatEmailDateTime = (iso: string) =>
    `${new Intl.DateTimeFormat("es-BO", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: EMAIL_TIME_ZONE,
    }).format(new Date(iso))} (hora de Bolivia)`;

export const formatPriceList = (prices: PromotionPrice[], pick: "original" | "final") =>
    prices.map((price) => formatCurrency(price[pick], price.currency)).join(" / ");

/** Descuento efectivo ("50%", o "hasta 50%" si varía entre monedas). */
export const formatDiscount = (prices: PromotionPrice[]) => {
    const percents = prices
        .filter((price) => price.original > 0)
        .map((price) => Math.round((1 - price.final / price.original) * 100));

    if (!percents.length) return "";
    const max = Math.max(...percents);
    return percents.every((percent) => percent === max) ? `${max}%` : `hasta ${max}%`;
};
