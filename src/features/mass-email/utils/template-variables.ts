import { EMAIL_VARIABLES, type EmailVariable } from "../constants/email-variables";

/** `{{nombre}}`, `{{ nombre }}`: letras minúsculas y guion bajo. */
const VARIABLE_PATTERN = /\{\{\s*([a-z_]+)\s*\}\}/g;

export type EmailVariableValues = Partial<Record<EmailVariable, string>>;

export const isEmailVariable = (name: string): name is EmailVariable => Object.hasOwn(EMAIL_VARIABLES, name);

export const hasVariables = (text: string) => new RegExp(VARIABLE_PATTERN.source).test(text);

/** Nombres de variables usados en el texto, sin repetir y en orden de aparición. */
export const extractVariables = (text: string): string[] => [
    ...new Set(Array.from(text.matchAll(VARIABLE_PATTERN), (match) => match[1])),
];

/** Variables escritas en el texto que el sistema no conoce (probable error de tipeo). */
export const findUnknownVariables = (text: string) => extractVariables(text).filter((name) => !isEmailVariable(name));

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export const escapeHtml = (value: string) => value.replace(/[&<>"]/g, (char) => HTML_ESCAPES[char]);

interface FillOptions {
    /** Escapa HTML en los valores (para el cuerpo en markdown, que admite HTML crudo). */
    escape?: boolean;
}

/**
 * Reemplaza cada `{{variable}}` conocida por su valor (vacío si no tiene).
 * Las desconocidas se dejan tal cual para que se vean en la vista previa.
 */
export const fillVariables = (text: string, values: EmailVariableValues, { escape = false }: FillOptions = {}) =>
    text.replace(VARIABLE_PATTERN, (match, name: string) => {
        if (!isEmailVariable(name)) return match;
        const value = values[name] ?? "";
        return escape ? escapeHtml(value) : value;
    });
