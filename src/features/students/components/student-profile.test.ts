import { describe, expect, it } from "vitest";

import { totalPaidByCurrency } from "./student-profile";

describe("totalPaidByCurrency", () => {
    it("suma por moneda sin mezclar Bs y USD", () => {
        expect(
            totalPaidByCurrency([
                { finalPrice: 100, currency: "BOB" },
                { finalPrice: 50, currency: "BOB" },
                { finalPrice: 20, currency: "USD" },
            ]),
        ).toEqual({ BOB: 150, USD: 20 });
    });

    it("devuelve un objeto vacío sin inscripciones", () => {
        expect(totalPaidByCurrency([])).toEqual({});
    });
});
