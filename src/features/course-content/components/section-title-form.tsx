"use client";

import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { sectionSchema, type SectionInput } from "../schema";

import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

interface Props {
    label: string;
    placeholder?: string;
    defaultTitle?: string;
    autoFocus?: boolean;
    onSubmit: (values: SectionInput) => Promise<unknown>;
    /** Acciones del formulario; el botón de envío debe ser `type="submit"`. */
    children: (state: { isSubmitting: boolean }) => ReactNode;
}

export const SectionTitleForm = ({ label, placeholder, defaultTitle = "", autoFocus, onSubmit, children }: Props) => {
    const form = useForm<SectionInput>({
        resolver: zodResolver(sectionSchema),
        defaultValues: { title: defaultTitle },
    });

    const handleSubmit = form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset({ title: "" });
    });

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-wrap items-start gap-2">
            <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid} className="w-full max-w-sm">
                        <FieldLabel htmlFor={`${field.name}-${label}`} className="sr-only">
                            {label}
                        </FieldLabel>
                        <Input
                            {...field}
                            id={`${field.name}-${label}`}
                            aria-invalid={fieldState.invalid}
                            placeholder={placeholder}
                            autoFocus={autoFocus}
                            autoComplete="off"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />
            {children({ isSubmitting: form.formState.isSubmitting })}
        </form>
    );
};
