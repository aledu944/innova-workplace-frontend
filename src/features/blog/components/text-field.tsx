import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

import type { BlogPostInput } from "../schema";
import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { Textarea } from "#/shared/components/ui/textarea";

interface Props {
    name: keyof BlogPostInput;
    label: ReactNode;
    placeholder?: string;
    multiline?: boolean;
    disabled?: boolean;
    /** Muestra cuántos caracteres van. */
    max?: number;
    className?: string;
}

export const TextField = ({ name, label, placeholder, multiline, disabled, max, className }: Props) => {
    const { control } = useFormContext<BlogPostInput>();
    const Control = multiline ? Textarea : Input;

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-baseline justify-between gap-3">
                        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
                        {max && (
                            <span className="text-xs tabular-nums text-muted-foreground">
                                {field.value.length}/{max}
                            </span>
                        )}
                    </div>
                    <Control {...field} id={field.name} placeholder={placeholder} disabled={disabled} aria-invalid={fieldState.invalid} className={className} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    );
};
