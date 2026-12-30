import { describe, expect, it } from "vitest";

import { extractInk, type Pixels } from "./extract-ink";

const paper = (width: number, height: number, light: (x: number) => number): Pixels => {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) data.set([light(i % width), light(i % width), light(i % width), 255], i * 4);
    return { data, width, height };
};
const alphaAt = ({ data, width }: Pixels, x: number, y: number) => data[(y * width + x) * 4 + 3];

describe("extractInk", () => {
    it("vuelve transparente el papel y recorta al trazo, aunque la foto tenga sombra", () => {
        const pixels = paper(320, 160, (x) => 250 - x * 0.35);
        for (let x = 60; x < 200; x++) for (let y = 70; y < 74; y++) pixels.data.set([20, 20, 60, 255], (y * 320 + x) * 4);

        expect(extractInk(pixels)).toEqual({ x: 60, y: 70, width: 140, height: 4 });
        expect(alphaAt(pixels, 100, 72)).toBe(255);
        expect(alphaAt(pixels, 5, 5)).toBe(0);
        expect(alphaAt(pixels, 315, 150)).toBe(0);
    });

    it("respeta un PNG que ya es transparente, aunque el trazo sea claro", () => {
        const pixels = paper(64, 64, () => 200);
        for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = 0;
        pixels.data[(10 * 64 + 20) * 4 + 3] = 255;
        expect(extractInk(pixels)).toEqual({ x: 20, y: 10, width: 1, height: 1 });
    });

    it("devuelve null si la hoja está vacía", () => {
        expect(extractInk(paper(64, 64, () => 245))).toBeNull();
    });
});
