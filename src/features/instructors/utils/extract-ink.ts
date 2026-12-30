export interface Pixels {
    data: Uint8ClampedArray;
    width: number;
    height: number;
}

export interface Bounds {
    x: number;
    y: number;
    width: number;
    height: number;
}

const BLOCK = 32;
/** Cuánto más oscuro que el papel debe ser un punto: desde aquí asoma y aquí ya es tinta plena. */
const INK_FROM = 0.14;
const INK_FULL = 0.45;
const VISIBLE_ALPHA = 60;

const luminance = (data: Uint8ClampedArray, i: number) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];

/** Luz del papel por zonas, para que la sombra de una foto no pase por tinta. */
const paperLight = ({ data, width, height }: Pixels) => {
    const cols = Math.ceil(width / BLOCK);
    const rows = Math.ceil(height / BLOCK);
    const blocks = new Float32Array(cols * rows);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const block = Math.floor(y / BLOCK) * cols + Math.floor(x / BLOCK);
            blocks[block] = Math.max(blocks[block], luminance(data, (y * width + x) * 4));
        }
    }

    const at = (col: number, row: number) => blocks[Math.min(rows - 1, Math.max(0, row)) * cols + Math.min(cols - 1, Math.max(0, col))];
    return (x: number, y: number) => {
        const [fx, fy] = [x / BLOCK - 0.5, y / BLOCK - 0.5];
        const [col, row] = [Math.floor(fx), Math.floor(fy)];
        const [tx, ty] = [fx - col, fy - row];
        return (
            (at(col, row) * (1 - tx) + at(col + 1, row) * tx) * (1 - ty) +
            (at(col, row + 1) * (1 - tx) + at(col + 1, row + 1) * tx) * ty
        );
    };
};

const hasTransparentBackground = ({ data }: Pixels) => {
    let transparent = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 10) transparent++;
    return transparent > data.length / 4 / 10;
};

/**
 * Deja solo el trazo: vuelve transparente el papel (en el mismo arreglo) y
 * devuelve el recuadro que ocupa la firma, o null si no se distingue ninguna.
 */
export const extractInk = (pixels: Pixels): Bounds | null => {
    const { data, width, height } = pixels;

    if (!hasTransparentBackground(pixels)) {
        const paper = paperLight(pixels);
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                const light = Math.max(1, paper(x, y));
                const darkness = (light - luminance(data, i)) / light;
                data[i + 3] = Math.round(Math.min(1, Math.max(0, (darkness - INK_FROM) / (INK_FULL - INK_FROM))) * 255);
            }
        }
    }

    let [left, top, right, bottom] = [width, height, -1, -1];
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (data[(y * width + x) * 4 + 3] < VISIBLE_ALPHA) continue;
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
        }
    }

    return right < 0 ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
};
