import { Checkbox } from "#/shared/components/ui/checkbox";
import { Input } from "#/shared/components/ui/input";
import { formatCurrency } from "#/shared/helpers";
import { cn } from "#/shared/lib/utils";

import type { Course } from "#/features/courses/entities/course.entity";
import type { PromotionOverride } from "../../schema";
import { discountedPrice, isValidOverride, type PromotionCurrency } from "../../utils/discounted-price";

interface Props {
    course: Course;
    /** El curso entra en la promoción (siempre true con alcance "todos"). */
    included: boolean;
    /** Con alcance "todos" el checkbox se muestra marcado pero no se puede cambiar. */
    lockedIncluded: boolean;
    onToggle: (checked: boolean) => void;
    percentBob: number;
    percentUsd: number;
    override: PromotionOverride | undefined;
    onOverrideChange: (override: PromotionOverride | null) => void;
}

const toNumberOrNull = (value: string) => (value === "" ? null : Number(value));

const PriceCell = ({
    currency,
    normal,
    final,
    included,
    special,
}: {
    currency: PromotionCurrency;
    normal: number;
    final: number;
    included: boolean;
    special: boolean;
}) => {
    const hasDiscount = included && final < normal;

    return (
        <span className="flex items-baseline justify-end gap-1.5 tabular-nums">
            {hasDiscount && <s className="text-xs text-muted-foreground">{formatCurrency(normal, currency)}</s>}
            <span
                className={cn(
                    "text-sm",
                    hasDiscount ? "font-semibold" : "text-muted-foreground",
                    special && hasDiscount && "text-primary",
                )}
            >
                {formatCurrency(hasDiscount ? final : normal, currency)}
            </span>
        </span>
    );
};

export const CoursePriceRow = ({
    course,
    included,
    lockedIncluded,
    onToggle,
    percentBob,
    percentUsd,
    override,
    onOverrideChange,
}: Props) => {
    const percentFinalBob = discountedPrice(course.priceBob, percentBob, "BOB");
    const percentFinalUsd = discountedPrice(course.priceUsd, percentUsd, "USD");
    const finalBob = override?.bob ?? percentFinalBob;
    const finalUsd = override?.usd ?? percentFinalUsd;
    const isAdjusting = override !== undefined;
    const checkboxId = `promo-course-${course.id}`;

    const bobInvalid = !isValidOverride(override?.bob ?? null, course.priceBob);
    const usdInvalid = !isValidOverride(override?.usd ?? null, course.priceUsd);

    // "Ajustar precio" arranca con el precio que ya da el %: solo se toca lo que se quiere cambiar.
    const startAdjusting = () => onOverrideChange({ courseId: course.id, bob: percentFinalBob, usd: percentFinalUsd });

    return (
        <li className={cn("flex flex-col gap-3 px-3 py-3", !included && "opacity-70")}>
            <div className="grid grid-cols-[auto_1fr] items-start gap-3 sm:grid-cols-[auto_1fr_6.5rem_6.5rem]">
                <Checkbox
                    id={checkboxId}
                    checked={included}
                    disabled={lockedIncluded}
                    onCheckedChange={(checked) => onToggle(checked === true)}
                    className="mt-0.5"
                />
                <div className="flex min-w-0 flex-col gap-1">
                    <label htmlFor={checkboxId} className="cursor-pointer text-sm leading-snug font-medium">
                        {course.title}
                    </label>
                    {included && (
                        <div className="flex flex-wrap items-center gap-2">
                            {isAdjusting && (
                                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                                    Precio especial
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={isAdjusting ? () => onOverrideChange(null) : startAdjusting}
                                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                                {isAdjusting ? "Volver al %" : "Ajustar precio"}
                            </button>
                        </div>
                    )}
                </div>
                <div className="col-start-2 flex gap-4 sm:contents">
                    <PriceCell currency="BOB" normal={course.priceBob} final={finalBob} included={included} special={override?.bob != null} />
                    <PriceCell currency="USD" normal={course.priceUsd} final={finalUsd} included={included} special={override?.usd != null} />
                </div>
            </div>

            {included && isAdjusting && (
                <div className="ml-7 grid gap-3 rounded-md bg-muted/50 p-3 sm:grid-cols-2">
                    <OverrideInput
                        id={`${checkboxId}-bob`}
                        label="Precio especial Bs"
                        normal={course.priceBob}
                        currency="BOB"
                        value={override.bob}
                        invalid={bobInvalid}
                        onChange={(bob) => onOverrideChange({ ...override, bob })}
                    />
                    <OverrideInput
                        id={`${checkboxId}-usd`}
                        label="Precio especial USD"
                        normal={course.priceUsd}
                        currency="USD"
                        step="0.01"
                        value={override.usd}
                        invalid={usdInvalid}
                        onChange={(usd) => onOverrideChange({ ...override, usd })}
                    />
                </div>
            )}
        </li>
    );
};

const OverrideInput = ({
    id,
    label,
    normal,
    currency,
    step,
    value,
    invalid,
    onChange,
}: {
    id: string;
    label: string;
    normal: number;
    currency: PromotionCurrency;
    step?: string;
    value: number | null;
    invalid: boolean;
    onChange: (value: number | null) => void;
}) => (
    <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-xs font-medium">
            {label}
        </label>
        <Input
            id={id}
            type="number"
            min={0}
            step={step}
            placeholder="Usa el %"
            value={value ?? ""}
            aria-invalid={invalid}
            onChange={(event) => onChange(toNumberOrNull(event.target.value))}
        />
        <span className={cn("text-xs", invalid ? "text-destructive" : "text-muted-foreground")}>
            {invalid
                ? `Debe ser menor al precio normal (${formatCurrency(normal, currency)}).`
                : `Precio normal: ${formatCurrency(normal, currency)}. Vacío = usa el %.`}
        </span>
    </div>
);
