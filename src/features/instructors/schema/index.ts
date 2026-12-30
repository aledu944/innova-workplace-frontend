import { z } from "zod";

export const instructorSchema = z.object({
    name: z.string().trim().min(1, "El nombre es obligatorio"),
    lastName: z.string().trim().min(1, "El apellido es obligatorio"),
    email: z.string().trim().email("El correo no es válido"),
    specialty: z.string().trim().optional(),
    bio: z.string().trim().optional(),
    photo: z.union([z.literal(""), z.string().trim().url("Debe ser una URL válida")]).optional(),
    isActive: z.boolean(),
});

export const instructorUpdateSchema = instructorSchema.extend({
    id: z.string().uuid("Profesor inválido"),
});

export const signatureUpdateSchema = z.object({
    id: z.uuid("Profesor inválido"),
    signature: z.string().startsWith("data:image/png;base64,", "La firma debe ser una imagen PNG").nullable(),
});

/** Esquema del formulario: el id solo existe al editar y lo exige `instructorUpdateSchema` en el servidor. */
export const instructorFormSchema = instructorSchema.extend({ id: z.string().optional() });

export type InstructorInput = z.input<typeof instructorFormSchema>;
