import type { Course } from "#/features/courses/entities/course.entity";
import type { PromotionScope } from "./scope-picker";

interface Props {
    label: string;
    percentBob: number;
    percentUsd: number;
    scope: PromotionScope;
    selectedCourses: Course[];
}

/** Mismo criterio que el banner de la web (`promo-countdown.tsx` en Innova-Code-Web). */
export const describeScope = (scope: PromotionScope, selectedCourses: { title: string }[]) => {
    if (scope === "all") return "en todos los cursos";
    if (selectedCourses.length === 1) return `en ${selectedCourses[0].title}`;
    return `en ${selectedCourses.length} cursos seleccionados`;
};

const percentLabel = (value: number) => (Number.isFinite(value) && value > 0 ? `−${value}%` : "−?%");

/** Vista previa del texto real que verá el visitante en la barra superior. */
export const BannerPreview = ({ label, percentBob, percentUsd, scope, selectedCourses }: Props) => {
    const where = describeScope(scope, selectedCourses);

    return (
        <div className="flex flex-col gap-1.5" aria-label="Vista previa del banner">
            {(
                [
                    ["Bolivia", percentBob],
                    ["Exterior", percentUsd],
                ] as const
            ).map(([region, percent]) => (
                <div key={region} className="flex items-center gap-2">
                    <span className="w-16 shrink-0 text-[11px] text-muted-foreground">{region}</span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 rounded-md bg-primary px-3 py-1.5 text-center text-xs text-primary-foreground">
                        <span className="font-semibold tracking-wide uppercase">{label || "Promoción"}</span>
                        <strong className="truncate">
                            {percentLabel(percent)} {where}
                        </strong>
                        <span className="font-mono tabular-nums opacity-90">Termina en 2d 04:12:09</span>
                    </div>
                </div>
            ))}
        </div>
    );
};
