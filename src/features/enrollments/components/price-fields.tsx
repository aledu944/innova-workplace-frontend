import { useEffect, useRef } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";

import { enrollmentsQueries } from "../queries/enrollments.queries";
import type { PaymentFieldsValues, PriceChoice } from "../schema";
import { PaymentMethod } from "../types/payment-methods.enum";

import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "#/shared/components/ui/select";
import { formatCurrency, formatPaymentMethod } from "#/shared/helpers";
import { cn } from "#/shared/lib/utils";

const CHOICE_LABELS: Record<PriceChoice, { label: string; hint: string }> = {
    KEEP: { label: "Dejar como está", hint: "No se toca el monto" },
    AUTO: { label: "Precio de hoy", hint: "Con la promoción vigente, si hay" },
    PROMOTION: { label: "Con una promoción", hint: "También las que ya vencieron" },
    MANUAL: { label: "Otro monto", hint: "Escribo cuánto se pagó" },
};

const NO_PROMOTION = "none";

interface Props {
    courseId: string;
    /** Al editar: respeta el precio de lista ya registrado. */
    enrollmentId?: string;
    /** Monto registrado hoy, para mostrarlo al dejarlo como está. */
    currentPaid?: number;
}

/** Método, moneda y cuánto se pagó. Vive dentro de un FormProvider con `PaymentFieldsValues`. */
export const PriceFields = ({ courseId, enrollmentId, currentPaid }: Props) => {
    const { control, setValue } = useFormContext<PaymentFieldsValues>();
    const [currency, priceMode, promotionId, finalPrice] = useWatch({
        control,
        name: ["currency", "priceMode", "promotionId", "finalPrice"],
    });

    const { data: result, isLoading } = useQuery({
        ...enrollmentsQueries.quote({ courseId, currency, enrollmentId }),
        enabled: Boolean(courseId),
    });
    const quote = result?.data ?? undefined;

    // Otro curso o moneda tiene otras promociones: la elegida deja de valer.
    const scope = `${courseId}:${currency}`;
    const previousScope = useRef(scope);
    useEffect(() => {
        if (previousScope.current === scope) return;
        previousScope.current = scope;
        setValue("promotionId", "");
    }, [scope, setValue]);

    const choices: PriceChoice[] = enrollmentId ? ["KEEP", "AUTO", "PROMOTION", "MANUAL"] : ["AUTO", "PROMOTION", "MANUAL"];
    const selectedPromotion = quote?.promotions.find((promotion) => promotion.id === promotionId);

    const typed = Number(finalPrice.replace(",", "."));
    const total =
        priceMode === "KEEP" ? currentPaid
        : priceMode === "AUTO" ? quote?.current.finalAmount
        : priceMode === "PROMOTION" ? selectedPromotion?.finalAmount
        : finalPrice && Number.isFinite(typed) ? typed
        : undefined;
    const money = (amount: number) => formatCurrency(amount, currency);

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                    name="paymentMethod"
                    control={control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>Método de pago</FieldLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id={field.name} className="w-full">
                                    <SelectValue placeholder="Selecciona un método" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.values(PaymentMethod).map((method) => (
                                        <SelectItem key={method} value={method}>{formatPaymentMethod(method)}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <Controller
                    name="currency"
                    control={control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>Moneda de cobro</FieldLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id={field.name} className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="BOB">Bolivianos (Bs)</SelectItem>
                                    <SelectItem value="USD">Dólares (USD)</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                />
            </div>

            <Controller
                name="priceMode"
                control={control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>¿Cuánto pagó?</FieldLabel>
                        <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-2 sm:grid-cols-2">
                            {choices.map((choice) => (
                                <label
                                    key={choice}
                                    className={cn(
                                        "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:border-primary/50",
                                        field.value === choice && "border-primary bg-primary/10",
                                    )}
                                >
                                    <RadioGroupItem value={choice} className="mt-0.5" />
                                    <span className="flex flex-col">
                                        <span className="text-sm font-medium">{CHOICE_LABELS[choice].label}</span>
                                        <span className="text-xs text-muted-foreground">{CHOICE_LABELS[choice].hint}</span>
                                    </span>
                                </label>
                            ))}
                        </RadioGroup>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            {(priceMode === "PROMOTION" || priceMode === "MANUAL") && (
                <Controller
                    name="promotionId"
                    control={control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>
                                {priceMode === "MANUAL" ? "Promoción relacionada (opcional)" : "Promoción"}
                            </FieldLabel>
                            <Select
                                value={field.value || (priceMode === "MANUAL" ? NO_PROMOTION : "")}
                                onValueChange={(value) => field.onChange(value === NO_PROMOTION ? "" : value)}
                                disabled={!quote}
                            >
                                <SelectTrigger id={field.name} className="w-full">
                                    <SelectValue placeholder={quote?.promotions.length ? "Elige la promoción" : "Ninguna promoción cubre este curso"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {priceMode === "MANUAL" && <SelectItem value={NO_PROMOTION}>Ninguna</SelectItem>}
                                    {quote?.promotions.map((promotion) => (
                                        <SelectItem key={promotion.id} value={promotion.id}>
                                            {promotion.name}
                                            {!promotion.isLive && " (no vigente)"} · {money(promotion.finalAmount)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            )}

            {priceMode === "MANUAL" && (
                <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
                    <Controller
                        name="finalPrice"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Monto pagado</FieldLabel>
                                <Input {...field} id={field.name} inputMode="decimal" placeholder="0" aria-invalid={fieldState.invalid} />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name="priceNote"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Motivo (opcional)</FieldLabel>
                                <Input {...field} id={field.name} placeholder="Acuerdo, beca, pago por adelantado" />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                </div>
            )}

            <dl className="grid grid-cols-3 gap-2 rounded-lg bg-muted/60 p-3 text-sm" aria-live="polite">
                {result?.error ? (
                    <p className="col-span-3 text-destructive">{result.error}</p>
                ) : !courseId ? (
                    <p className="col-span-3 text-muted-foreground">Elige un curso para ver los precios.</p>
                ) : (
                    <>
                        <div>
                            <dt className="text-xs text-muted-foreground">Precio de lista</dt>
                            <dd className="font-medium tabular-nums">{quote ? money(quote.listPrice) : isLoading ? "…" : "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">Descuento</dt>
                            <dd className="font-medium tabular-nums">
                                {quote && total !== undefined && total <= quote.listPrice ? money(quote.listPrice - total) : "—"}
                            </dd>
                        </div>
                        <div className="text-right">
                            <dt className="text-xs text-muted-foreground">Se registra</dt>
                            <dd className="text-lg font-bold tabular-nums">{total !== undefined ? money(total) : "—"}</dd>
                        </div>
                        {quote && total !== undefined && total > quote.listPrice && priceMode === "MANUAL" && (
                            <p className="col-span-3 text-destructive">El monto no puede superar el precio de lista.</p>
                        )}
                    </>
                )}
            </dl>
        </>
    );
};
