import { extractInk } from "./extract-ink";

const TYPES = ["image/png", "image/jpeg"];
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_READ_SIDE = 1600;
/** El backend acepta 300 KB; en base64 son unos 409 600 caracteres. */
const MAX_DATA_URI = 400_000;
const WIDTHS = [900, 700, 500, 350];
const MAX_HEIGHT = 500;

const canvasOf = (width: number, height: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Tu navegador no pudo procesar la imagen.");
    return { canvas, context };
};

/** De una foto o un escaneo a un PNG transparente, recortado a la firma. */
export const prepareSignature = async (file: File): Promise<string> => {
    if (!TYPES.includes(file.type)) throw new Error("Sube la firma en PNG o JPG.");
    if (file.size > MAX_FILE_BYTES) throw new Error("La imagen pesa más de 10 MB.");

    const image = await createImageBitmap(file).catch(() => {
        throw new Error("No se pudo leer la imagen. Prueba con otro archivo.");
    });
    const scale = Math.min(1, MAX_READ_SIDE / Math.max(image.width, image.height));
    const source = canvasOf(image.width * scale, image.height * scale);
    source.context.drawImage(image, 0, 0, source.canvas.width, source.canvas.height);
    image.close();

    const pixels = source.context.getImageData(0, 0, source.canvas.width, source.canvas.height);
    const ink = extractInk(pixels);
    if (!ink) throw new Error("No se distingue ninguna firma. Usa tinta oscura sobre papel blanco.");
    source.context.putImageData(pixels, 0, 0);

    for (const width of WIDTHS) {
        const fit = Math.min(1, width / ink.width, MAX_HEIGHT / ink.height);
        const output = canvasOf(ink.width * fit, ink.height * fit);
        output.context.drawImage(source.canvas, ink.x, ink.y, ink.width, ink.height, 0, 0, output.canvas.width, output.canvas.height);
        const dataUri = output.canvas.toDataURL("image/png");
        if (dataUri.length <= MAX_DATA_URI) return dataUri;
    }
    throw new Error("La firma sigue pesando demasiado. Prueba con una foto más nítida.");
};
