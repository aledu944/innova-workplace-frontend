import { describe, expect, it } from "vitest";

import type { BlogPostInput } from "../schema";
import { checkSeo, toSlug } from "./seo-check";

const post: BlogPostInput = {
    title: "Cómo empezar con NestJS sin perderte",
    slug: "",
    excerpt: "Una ruta corta para construir tu primera API con NestJS, paso a paso y con ejemplos reales.",
    content: `## Antes de empezar\n\n${"palabra ".repeat(320)}\n\nMira el [curso](/cursos/nestjs).\n\n![Terminal](https://x.test/a.png)`,
    coverUrl: "https://x.test/portada.png",
    coverAlt: "Editor de código",
    tags: "nestjs",
    seoTitle: "",
    seoDescription: "",
};

const failing = (changes: Partial<BlogPostInput> = {}) =>
    checkSeo({ ...post, ...changes }).filter((check) => !check.ok).map((check) => check.id);

describe("checkSeo", () => {
    it("un artículo completo no tiene pendientes", () => {
        expect(failing()).toEqual([]);
    });

    it("marca lo que falta para publicar", () => {
        expect(failing({ coverAlt: " ", excerpt: "" })).toEqual(expect.arrayContaining(["cover-alt", "excerpt"]));
    });

    it("revisa encabezados, alt y enlaces fuera de los bloques de código", () => {
        const content = "# Uno\n\n#### Salto\n\n![](a.png)\n\n```md\n[no](/cuenta)\n```";
        expect(failing({ content })).toEqual(expect.arrayContaining(["h1", "headings", "image-alt", "internal-link"]));
    });

    it("genera el slug sin tildes", () => {
        expect(toSlug("¿Qué es Angular? Introducción")).toBe("que-es-angular-introduccion");
    });
});
