import { Controller, type UseFormReturn } from "react-hook-form";

import type { InstructorInput } from "../schema";

import { Button } from "#/shared/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { Spinner } from "#/shared/components/ui/spinner";
import { Switch } from "#/shared/components/ui/switch";
import { Textarea } from "#/shared/components/ui/textarea";

interface Props {
    form: UseFormReturn<InstructorInput>;
    onSubmit: (e?: React.BaseSyntheticEvent) => void;
    isSubmitting?: boolean;
    submitLabel?: string;
    /** Campos que se guardan aparte del formulario. */
    children?: React.ReactNode;
}

export const InstructorForm = ({ form, onSubmit, isSubmitting = false, submitLabel = "Guardar", children }: Props) => (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <div className="grid gap-5 sm:grid-cols-2">
            <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                            Nombre <span className="text-destructive">*</span>
                        </FieldLabel>
                        <Input {...field} id={field.name} aria-invalid={fieldState.invalid} autoComplete="off" />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />
            <Controller
                name="lastName"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                            Apellido <span className="text-destructive">*</span>
                        </FieldLabel>
                        <Input {...field} id={field.name} aria-invalid={fieldState.invalid} autoComplete="off" />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />
        </div>

        <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                        Correo <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input {...field} id={field.name} type="email" aria-invalid={fieldState.invalid} autoComplete="off" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />

        <Controller
            name="specialty"
            control={form.control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Especialidad</FieldLabel>
                    <Input {...field} value={field.value ?? ""} id={field.name} placeholder="Ej. Desarrollo web full stack" aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />

        <Controller
            name="photo"
            control={form.control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Foto (URL)</FieldLabel>
                    <Input {...field} value={field.value ?? ""} id={field.name} placeholder="https://" aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />

        <Controller
            name="bio"
            control={form.control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Biografía</FieldLabel>
                    <Textarea {...field} value={field.value ?? ""} id={field.name} rows={4} aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />

        <Controller
            name="isActive"
            control={form.control}
            render={({ field, fieldState }) => (
                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} onBlur={field.onBlur} />
                    <div className="flex flex-col gap-1">
                        <FieldLabel htmlFor={field.name}>{field.value ? "Profesor activo" : "Profesor inactivo"}</FieldLabel>
                        <FieldDescription>Solo los profesores activos aparecen al asignar un curso.</FieldDescription>
                    </div>
                </Field>
            )}
        />

        {children}

        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-fit">
                {isSubmitting && <Spinner className="size-5" />}
                {submitLabel}
            </Button>
        </div>
    </form>
);
