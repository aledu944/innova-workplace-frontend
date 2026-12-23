import type { BlogPostInput } from "../schema";

export interface SeoCheck {
    id: string;
    label: string;
    ok: boolean;
    /** `true`: sin esto no se puede publicar (la API lo exige también). */
    required: boolean;
}

export const DESCRIPTION_MAX = 160;
const MIN_WORDS = 300;

/** El mismo slug que genera la API cuando se deja vacío. */
export const toSlug = (text: string) =>
    text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .replace(/[\W_]+/g, "-")
        .replace(/^-+|-+$/g, "");

export const countWords = (markdown: string) => markdown.split(/\s+/).filter(Boolean).length;

/** Lo que verán Google y las redes: los campos SEO y, si faltan, los del artículo. */
export const searchSnippet = (post: BlogPostInput) => ({
    title: post.seoTitle.trim() || post.title.trim(),
    description: post.seoDescription.trim() || post.excerpt.trim(),
    slug: post.slug || toSlug(post.title),
});

export const checkSeo = (post: BlogPostInput): SeoCheck[] => {
    const { title, description, slug } = searchSnippet(post);
    // Los bloques de código no cuentan como encabezados, imágenes ni enlaces.
    const prose = post.content.replace(/```[\s\S]*?```/g, "");
    const levels = [...prose.matchAll(/^(#{1,6})\s/gm)].map((match) => match[1].length);
    const images = [...prose.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)];
    const skipsLevel = levels.some((level, index) => level > (levels[index - 1] ?? 2) + 1);
    const hasInternalLink = /(?<!!)\[[^\]]+\]\((\/(?!\/)|https?:\/\/(www\.)?innova-code\.dev)/.test(prose);

    const required = (id: string, ok: boolean, label: string): SeoCheck => ({ id, ok, label, required: true });
    const advice = (id: string, ok: boolean, label: string): SeoCheck => ({ id, ok, label, required: false });

    return [
        required("title", Boolean(post.title.trim()), "Tiene título"),
        required("slug", Boolean(slug), "Tiene dirección (slug)"),
        required("excerpt", Boolean(post.excerpt.trim()), "Tiene extracto"),
        required("description-max", description.length <= DESCRIPTION_MAX, `La descripción cabe en ${DESCRIPTION_MAX} caracteres`),
        required("cover", Boolean(post.coverUrl), "Tiene imagen de portada"),
        required("cover-alt", Boolean(post.coverAlt.trim()), "La portada tiene texto alternativo"),
        required("content", Boolean(post.content.trim()), "El artículo tiene contenido"),
        advice("title-length", title.length >= 30 && title.length <= 60, `Título para Google entre 30 y 60 caracteres (${title.length})`),
        advice("description-length", description.length >= 70 && description.length <= DESCRIPTION_MAX, `Descripción entre 70 y 160 caracteres (${description.length})`),
        advice("words", countWords(post.content) >= MIN_WORDS, `Al menos ${MIN_WORDS} palabras (${countWords(post.content)})`),
        advice("h1", !levels.includes(1), "Sin encabezados # en el texto: el título ya es el H1"),
        advice("headings", !skipsLevel, "Encabezados en orden, sin saltarse niveles"),
        advice("image-alt", images.every((image) => image[1].trim()), "Todas las imágenes del texto tienen descripción"),
        advice("internal-link", hasInternalLink, "Enlaza a otra página de Innova Code (un curso, por ejemplo)"),
    ];
};
