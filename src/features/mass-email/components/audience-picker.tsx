import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { X } from "lucide-react";

import type { Course } from "#/features/courses/entities/course.entity";
import { CourseCombobox } from "#/features/courses/components/course-combobox";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/shared/components/ui/select";
import { cn } from "#/shared/lib/utils";

import { AUDIENCE_OPTIONS, CERTIFICATE_OPTIONS, CERTIFICATE_FILTERS, RECIPIENT_AUDIENCES } from "../constants/audiences";
import type { MassEmailFormValues } from "../schemas/mass-email-form.schema";

interface Props {
    form: UseFormReturn<MassEmailFormValues>;
    findCourse: (id: string) => Course | null;
}

export const AudiencePicker = ({ form, findCourse }: Props) => {
    const audience = useWatch({ control: form.control, name: "filters.audience" });
    const usesEnrollmentFilters = audience !== "NO_ENROLLMENTS";

    return (
        <div className="flex flex-col gap-6">
            <Controller
                name="filters.audience"
                control={form.control}
                render={({ field }) => (
                    <RadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                        className="grid gap-3 sm:grid-cols-2"
                        aria-label="Audiencia"
                    >
                        {RECIPIENT_AUDIENCES.map((value) => (
                            <label
                                key={value}
                                htmlFor={`audience-${value}`}
                                className={cn(
                                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-accent/40",
                                    field.value === value && "border-primary/60 bg-primary/5",
                                )}
                            >
                                <RadioGroupItem id={`audience-${value}`} value={value} className="mt-0.5" />
                                <span className="flex flex-col gap-0.5">
                                    <span className="text-sm font-medium">{AUDIENCE_OPTIONS[value].label}</span>
                                    <span className="text-xs text-muted-foreground">{AUDIENCE_OPTIONS[value].description}</span>
                                </span>
                            </label>
                        ))}
                    </RadioGroup>
                )}
            />

            {audience === "COURSES" && (
                <Controller
                    name="filters.courseIds"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="audience-course">
                                Cursos <span className="text-destructive">*</span>
                            </FieldLabel>
                            <CourseCombobox
                                id="audience-course"
                                value=""
                                invalid={fieldState.invalid}
                                onValueChange={(courseId) => {
                                    if (courseId && !field.value.includes(courseId)) field.onChange([...field.value, courseId]);
                                }}
                            />
                            {field.value.length > 0 && (
                                <ul className="flex flex-wrap gap-2" aria-label="Cursos elegidos">
                                    {field.value.map((courseId) => (
                                        <li key={courseId}>
                                            <Badge variant="outline" className="gap-1.5 py-1 pr-1 pl-3 text-sm">
                                                {findCourse(courseId)?.title ?? "Curso"}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    aria-label={`Quitar ${findCourse(courseId)?.title ?? "curso"}`}
                                                    onClick={() => field.onChange(field.value.filter((id) => id !== courseId))}
                                                >
                                                    <X />
                                                </Button>
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {audience === "INACTIVE" && (
                <Controller
                    name="filters.inactiveSince"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid} className="sm:max-w-xs">
                            <FieldLabel htmlFor="inactive-since">
                                Sin inscribirse desde <span className="text-destructive">*</span>
                            </FieldLabel>
                            <Input {...field} id="inactive-since" type="date" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {usesEnrollmentFilters && (
                <fieldset className="grid gap-4 rounded-xl border border-dashed p-4 sm:grid-cols-3">
                    <legend className="px-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Afinar por inscripción
                    </legend>
                    <Controller
                        name="filters.certificate"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="certificate-filter">Certificado</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger id="certificate-filter">
                                        <SelectValue>{CERTIFICATE_OPTIONS[field.value]}</SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CERTIFICATE_FILTERS.map((value) => (
                                            <SelectItem key={value} value={value}>
                                                {CERTIFICATE_OPTIONS[value]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="filters.enrolledFrom"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="enrolled-from">Inscritos desde</FieldLabel>
                                <Input {...field} id="enrolled-from" type="date" aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="filters.enrolledTo"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="enrolled-to">Hasta</FieldLabel>
                                <Input {...field} id="enrolled-to" type="date" aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </fieldset>
            )}
        </div>
    );
};
