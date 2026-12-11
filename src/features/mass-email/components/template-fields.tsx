import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { TriangleAlert } from "lucide-react";

import { CourseCombobox } from "#/features/courses/components/course-combobox";
import type { Course } from "#/features/courses/entities/course.entity";
import type { Promotion } from "#/features/promotions/entities/promotion.entity";
import { formatDate } from "#/shared/helpers/format-date";
import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/shared/components/ui/select";
import { Textarea } from "#/shared/components/ui/textarea";

import { EMAIL_TEMPLATES } from "../constants/email-templates";
import type { PriceDisplay } from "../schemas/email-draft.schema";
import type { MassEmailFormValues } from "../schemas/mass-email-form.schema";
import { isCourseInPromotion } from "../utils/promotion-prices";

interface Props {
    form: UseFormReturn<MassEmailFormValues>;
    promotions: Promotion[];
    findCourse: (id: string) => Course | null;
    findPromotion: (id: string) => Promotion | null;
}

const PRICE_DISPLAY_LABELS: Record<PriceDisplay, string> = {
    BOTH: "Bs y USD",
    BOB: "Solo Bs (Bolivia)",
    USD: "Solo USD (exterior)",
};

const Required = () => <span className="text-destructive">*</span>;

const promotionStatus = (promotion: Promotion) => {
    const now = Date.now();
    if (!promotion.isActive) return "inactiva";
    if (promotion.endsAt.getTime() < now) return "vencida";
    if (promotion.startsAt.getTime() > now) return `empieza el ${formatDate(promotion.startsAt)}`;
    return `vigente hasta el ${formatDate(promotion.endsAt)}`;
};

/** Campos propios de cada plantilla (curso, promoción, clase, cierre, encuesta). */
export const TemplateFields = ({ form, promotions, findCourse, findPromotion }: Props) => {
    const [templateKey, courseId, promotionId] = useWatch({
        control: form.control,
        name: ["draft.template", "draft.courseId", "draft.promotionId"],
    });
    const template = EMAIL_TEMPLATES[templateKey];
    const shows = (field: (typeof template.fields)[number]) => template.fields.includes(field);
    const isRequired = (field: (typeof template.fields)[number]) => template.required.includes(field);

    if (!template.fields.length) return null;

    const course = findCourse(courseId);
    const promotion = findPromotion(promotionId);
    const courseOutsidePromotion = course && promotion && !isCourseInPromotion(course, promotion);

    return (
        <div className="grid gap-5 border-t pt-6 sm:grid-cols-2">
            {shows("course") && (
                <Controller
                    name="draft.courseId"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid} className={shows("promotion") ? "" : "sm:col-span-2"}>
                            <FieldLabel htmlFor="draft-course">
                                Curso {isRequired("course") ? <Required /> : <span className="font-normal text-muted-foreground">(opcional: si no eliges, cada estudiante ve su curso más reciente)</span>}
                            </FieldLabel>
                            <CourseCombobox
                                id="draft-course"
                                value={field.value}
                                onValueChange={field.onChange}
                                invalid={fieldState.invalid}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {shows("promotion") && (
                <>
                    <Controller
                        name="draft.promotionId"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="draft-promotion">
                                    Promoción <Required />
                                </FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger id="draft-promotion" aria-invalid={fieldState.invalid}>
                                        <SelectValue placeholder={promotions.length ? "Elige una promoción" : "No hay promociones creadas"}>
                                            {field.value ? findPromotion(field.value)?.name : undefined}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {promotions.map((item) => (
                                            <SelectItem key={item.id} value={item.id}>
                                                {item.name}
                                                <span className="text-xs text-muted-foreground">· {promotionStatus(item)}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="draft.priceDisplay"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="draft-price-display">Precios a mostrar</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger id="draft-price-display">
                                        <SelectValue>{PRICE_DISPLAY_LABELS[field.value]}</SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(PRICE_DISPLAY_LABELS).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    {courseOutsidePromotion && (
                        <p role="alert" className="flex items-center gap-2 text-sm text-amber-400 sm:col-span-2">
                            <TriangleAlert className="size-4 shrink-0" aria-hidden />
                            «{course.title}» no está incluido en «{promotion.name}»: el correo mostraría el precio normal.
                        </p>
                    )}
                </>
            )}

            {shows("event") && (
                <>
                    <Controller
                        name="draft.eventTitle"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
                                <FieldLabel htmlFor="draft-event-title">
                                    Título de la clase <Required />
                                </FieldLabel>
                                <Input {...field} id="draft-event-title" placeholder="Tu primer agente con IA en 60 minutos" aria-invalid={fieldState.invalid} autoComplete="off" />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="draft.eventDate"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="draft-event-date">
                                    Fecha y hora (tu hora local) <Required />
                                </FieldLabel>
                                <Input {...field} id="draft-event-date" type="datetime-local" aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="draft.eventUrl"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="draft-event-url">
                                    Enlace para unirse <Required />
                                </FieldLabel>
                                <Input {...field} id="draft-event-url" type="url" placeholder="https://meet.google.com/..." aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="draft.eventDescription"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
                                <FieldLabel htmlFor="draft-event-description">Descripción</FieldLabel>
                                <Textarea {...field} id="draft-event-description" rows={3} placeholder="Qué van a aprender y para quién es." aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </>
            )}

            {shows("deadline") && (
                <Controller
                    name="draft.deadline"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="draft-deadline">
                                Cierre de inscripciones <Required />
                            </FieldLabel>
                            <Input {...field} id="draft-deadline" type="date" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {shows("survey") && (
                <Controller
                    name="draft.surveyUrl"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="draft-survey">
                                Enlace a la encuesta <Required />
                            </FieldLabel>
                            <Input {...field} id="draft-survey" type="url" placeholder="https://forms.gle/..." aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}
        </div>
    );
};
