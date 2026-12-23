import { createHash } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";

const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const FOLDER = "innova-code/blog";

/** Subida firmada: las credenciales de Cloudinary no salen del servidor. */
export const uploadBlogImage = createServerFn({ method: "POST" })
    .validator((input: FormData) => input)
    .handler(async ({ data: form }) => {
        // Antes de firmar nada: sin sesión válida esto redirige al login.
        await apiClient.get("/auth/check-status");

        const file = form.get("file");
        if (!(file instanceof File) || !TYPES.includes(file.type)) {
            return { url: null, error: "Sube una imagen JPG, PNG, WebP o AVIF." };
        }
        if (file.size > MAX_BYTES) return { url: null, error: "La imagen pesa más de 4 MB." };

        const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
        if (!cloud || !key || !secret) {
            return { url: null, error: "Falta configurar Cloudinary (CLOUDINARY_*). Mientras tanto, pega una URL." };
        }

        const timestamp = Math.floor(Date.now() / 1000).toString();
        const signature = createHash("sha1").update(`folder=${FOLDER}&timestamp=${timestamp}${secret}`).digest("hex");
        const body = new FormData();
        for (const [name, value] of Object.entries({ file, api_key: key, timestamp, signature, folder: FOLDER })) {
            body.append(name, value);
        }

        const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, {
            method: "POST",
            body,
        });
        if (!response.ok) return { url: null, error: "Cloudinary rechazó la imagen. Revisa las credenciales." };

        const { secure_url: url } = (await response.json()) as { secure_url: string };
        return { url, error: null };
    });
