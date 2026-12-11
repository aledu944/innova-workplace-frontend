"use client";

import type { BaseSyntheticEvent } from "react";
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import { PlusIcon, Trash2Icon } from "lucide-react";

import type { ResourcesInput } from "../schema";

import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { Spinner } from "#/shared/components/ui/spinner";

interface Props {
    form: UseFormReturn<ResourcesInput, unknown, ResourcesInput>;
    onSubmit: (e?: BaseSyntheticEvent) => void;
    isSubmitting: boolean;
}

export const CourseResourcesForm = ({ form, onSubmit, isSubmitting }: Props) => {
    const { fields, append, remove } = useFieldArray({ control: form.control, name: "docs" });

    return (
        <Card>
            <CardContent>
                <form onSubmit={onSubmit} className="space-y-5">
                    <div>
                        <h2 className="text-lg font-semibold">Recursos del curso</h2>
                        <p className="text-sm text-muted-foreground">
                            Repositorio, slides y documentos compartidos con los estudiantes inscritos.
                        </p>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-2">
                        <Controller
                            name="repositoryUrl"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor={field.name}>Repositorio (GitHub)</FieldLabel>
                                    <Input {...field} id={field.name} placeholder="https://github.com/innovacode/curso" />
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                        <Controller
                            name="slidesUrl"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor={field.name}>Slides</FieldLabel>
                                    <Input {...field} id={field.name} placeholder="https://docs.google.com/presentation/..." />
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">Documentos</p>
                            <Button type="button" variant="outline" size="sm" onClick={() => append({ label: "", url: "" })}>
                                <PlusIcon className="size-4" />
                                Agregar documento
                            </Button>
                        </div>

                        {fields.length === 0 && <p className="text-sm text-muted-foreground">Sin documentos.</p>}

                        {fields.map((item, index) => (
                            <div key={item.id} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-start">
                                <Controller
                                    name={`docs.${index}.label`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <Input {...field} aria-label="Etiqueta" placeholder="Etiqueta" />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                                <Controller
                                    name={`docs.${index}.url`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <Input {...field} aria-label="URL" placeholder="https://..." />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                                <Button type="button" variant="ghost" size="icon" aria-label="Quitar documento" onClick={() => remove(index)}>
                                    <Trash2Icon className="size-4" />
                                </Button>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Spinner />}
                            Guardar recursos
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};
