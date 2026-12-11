import { describe, expect, it } from "vitest";

import { getPageItems } from "./pagination-buttons";

describe("getPageItems", () => {
    it("muestra todas las páginas cuando son pocas", () => {
        expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it("recorta con puntos suspensivos alrededor de la página actual", () => {
        expect(getPageItems(10, 20)).toEqual([1, "ellipsis-start", 9, 10, 11, "ellipsis-end", 20]);
    });

    it("no duplica la primera ni la última página en los extremos", () => {
        expect(getPageItems(1, 20)).toEqual([1, 2, "ellipsis-end", 20]);
        expect(getPageItems(20, 20)).toEqual([1, "ellipsis-start", 19, 20]);
    });
});
