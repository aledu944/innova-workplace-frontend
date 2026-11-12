import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";

import type { PromotionFormValues } from "../../schema";
import { isValidOverride } from "../../utils/discounted-price";
import { BannerPreview } from "./banner-preview";
import { CoursePriceList } from "./course-price-list";
import { ScopePicker } from "./scope-picker";

import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";

interface Props {
    form: UseFormReturn<PromotionFormValues>;
    onSubmit: (e?: React.BaseSyntheticEvent) => void;
    isSubmitting?: boolean;
    submitLabel?: string;
}

const Section = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
    <section className="flex flex-col gap-4 border-t pt-5 first:border-t-0 first:pt-0">
        <header className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold">{title}</h3>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </header>
        {children}
    </section>
);

const PercentInput = ({
    form,
    name,
    label,
}: {
    form: UseFormReturn<PromotionFormValues>;
    name: "percentBob" | "percentUsd";
    label: string;
}) => (
    <Controller
        name={name}
        control={form.control}
        render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                    {label} <span className="text-destructive">*</span>
                </FieldLabel>
                <div className="relative">
                    <Input
                        id={field.name}
                        type="number"
                        min={1}
                        max={99}
                        className="pr-8"
                        value={Number.isNaN(field.value) ? "" : field.value}
                        onChange={(event) => field.onChange(event.target.valueAsNumber)}
                        aria-invalid={fieldState.invalid}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">%</span>
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
        )}
    />
);

export const PromotionForm = ({ form, onSubmit, isSubmitting = false, submitLabel = "Guardar" }: Props) => {
    const { data, isLoading } = useQuery({ ...coursesQueries.list({ limit: 100 }), staleTime: 60_000 });
    const courses = data?.courses ?? [];
    const [overrideError, setOverrideError] = useState<string | null>(null);

    const [badgeText, percentBob, percentUsd, scope, selectedCourseIds, overrides] = useWatch({
        control: form.control,
        name: ["badgeText", "percentBob", "percentUsd", "scope", "selectedCourseIds", "overrides"],
    });

    const selectedCourses = courses.filter((course) => selectedCourseIds.includes(course.id));

    // El backend rechaza precios especiales que no bajan el precio normal: se avisa antes de enviar.
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        const invalid = overrides.find((override) => {
            const course = courses.find((item) => item.id === override.courseId);
            const included = scope === "all" || selectedCourseIds.includes(override.courseId);
            return (
                course &&
                included &&
                (!isValidOverride(override.bob, course.priceBob) || !isValidOverride(override.usd, course.priceUsd))
            );
        });

        if (invalid) {
            event.preventDefault();
            const title = courses.find((course) => course.id === invalid.courseId)?.title;
            setOverrideError(`El precio especial de «${title}» debe ser menor a su precio normal.`);
            return;
        }

        setOverrideError(null);
        onSubmit(event);
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            <Section title="Campaña">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Nombre <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input {...field} id={field.name} placeholder="Black Friday 2026" aria-invalid={fieldState.invalid} autoComplete="off" />
                                <FieldDescription>Solo lo ves tú en el panel.</FieldDescription>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="badgeText"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Etiqueta en la web</FieldLabel>
                                <Input {...field} id={field.name} placeholder="BLACK FRIDAY" aria-invalid={fieldState.invalid} autoComplete="off" />
                                <FieldDescription>Vacía: se muestra el % de descuento.</FieldDescription>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Controller
                        name="startsAt"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Inicio <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input {...field} id={field.name} type="datetime-local" aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="endsAt"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Fin <span className="text-destructive">*</span>
                                </FieldLabel>
                                <Input {...field} id={field.name} type="datetime-local" aria-invalid={fieldState.invalid} />
                                <FieldDescription>Vence sola en esta fecha.</FieldDescription>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </div>
            </Section>

            <Section title="Descuento" description="Se resta del precio normal de cada curso. Puedes poner un % distinto para cada moneda.">
                <div className="grid gap-5 sm:grid-cols-2">
                    <PercentInput form={form} name="percentBob" label="Bolivia (Bs)" />
                    <PercentInput form={form} name="percentUsd" label="Exterior (USD)" />
                </div>
            </Section>

            <Section title="¿A qué cursos aplica?">
                <Controller
                    name="scope"
                    control={form.control}
                    render={({ field }) => <ScopePicker value={field.value} onChange={field.onChange} />}
                />

                <Controller
                    name="selectedCourseIds"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <CoursePriceList
                            courses={courses}
                            isLoading={isLoading}
                            scope={scope}
                            percentBob={percentBob}
                            percentUsd={percentUsd}
                            selectedIds={field.value}
                            onSelectedIdsChange={field.onChange}
                            overrides={overrides}
                            onOverridesChange={(next) => {
                                setOverrideError(null);
                                form.setValue("overrides", next, { shouldDirty: true });
                            }}
                            error={fieldState.error?.message ?? overrideError ?? undefined}
                        />
                    )}
                />
            </Section>

            <Section title="Banner en la web">
                <Controller
                    name="showBanner"
                    control={form.control}
                    render={({ field }) => (
                        <label className="flex cursor-pointer items-start gap-3">
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => field.onChange(checked === true)}
                                onBlur={field.onBlur}
                                className="mt-0.5"
                            />
                            <span className="flex flex-col gap-1">
                                <span className="text-sm font-medium">Mostrar barra superior con cuenta regresiva</span>
                                <span className="text-xs text-muted-foreground">
                                    Se ve encima del menú de la web mientras la promoción esté vigente. Los precios con descuento se muestran igual aunque la desmarques.
                                </span>
                            </span>
                        </label>
                    )}
                />
                {form.watch("showBanner") && (
                    <BannerPreview
                        label={badgeText}
                        percentBob={percentBob}
                        percentUsd={percentUsd}
                        scope={scope}
                        selectedCourses={selectedCourses}
                    />
                )}
            </Section>

            <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                Las promociones nuevas se guardan <strong>apagadas</strong>. Actívala desde la tabla cuando estés listo; puedes apagarla en cualquier momento.
            </p>

            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-fit">
                    {isSubmitting && <Spinner className="size-5" />}
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
};
