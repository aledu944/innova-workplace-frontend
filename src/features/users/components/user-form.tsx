import { useState } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import type { UserFormInput } from "../schema";

import { Button } from "@/shared/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/shared/components/ui/input-group";
import { Spinner } from "@/shared/components/ui/spinner";

interface Props {
    form: UseFormReturn<UserFormInput>;
    onSubmit: (e?: React.BaseSyntheticEvent) => void;
    isEditing?: boolean;
    isSubmitting?: boolean;
    submitLabel?: string;
}

export const UserForm = ({ form, onSubmit, isEditing = false, isSubmitting = false, submitLabel = "Guardar" }: Props) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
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
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                            {isEditing ? "Nueva contraseña" : "Contraseña"}
                            {!isEditing && <span className="text-destructive"> *</span>}
                        </FieldLabel>
                        <InputGroup>
                            <InputGroupInput
                                {...field}
                                value={field.value ?? ""}
                                id={field.name}
                                type={showPassword ? "text" : "password"}
                                aria-invalid={fieldState.invalid}
                                autoComplete="new-password"
                            />
                            <InputGroupAddon align="inline-end">
                                <button
                                    type="button"
                                    className="mr-2"
                                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    onClick={() => setShowPassword((visible) => !visible)}
                                >
                                    {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                                </button>
                            </InputGroupAddon>
                        </InputGroup>
                        <FieldDescription>
                            {isEditing
                                ? "Déjala vacía para conservar la actual."
                                : "Mínimo 8 caracteres con mayúscula, minúscula, número y símbolo. Se guarda cifrada."}
                        </FieldDescription>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-fit">
                    {isSubmitting && <Spinner className="size-5" />}
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
};
