import { z } from "zod";

/** Misma regla que `@IsStrongPassword()` del backend (8+ caracteres, minúscula, mayúscula, número y símbolo). */
export const strongPassword = z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[a-z]/, "Incluye una minúscula")
    .regex(/[A-Z]/, "Incluye una mayúscula")
    .regex(/\d/, "Incluye un número")
    .regex(/[^A-Za-z0-9]/, "Incluye un símbolo");

const userFields = {
    name: z.string().trim().min(1, "El nombre es obligatorio"),
    lastName: z.string().trim().min(1, "El apellido es obligatorio"),
    email: z.string().trim().email("El correo no es válido"),
};

// Contrato del servidor.
export const createUserSchema = z.object({ ...userFields, password: strongPassword });
export const updateUserSchema = z.object({
    ...userFields,
    id: z.string().uuid("Usuario inválido"),
    password: strongPassword.optional(),
});

// Esquemas de formulario: al editar, la contraseña vacía conserva la actual.
export const userFormSchema = z.object({
    ...userFields,
    id: z.string().optional(),
    password: z.union([z.literal(""), strongPassword]).optional(),
});

export const userCreateFormSchema = userFormSchema.refine((values) => Boolean(values.password), {
    path: ["password"],
    message: "La contraseña es obligatoria",
});

export type UserFormInput = z.input<typeof userFormSchema>;
