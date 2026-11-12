import { useMemo, useState } from "react";
import { SearchIcon } from "lucide-react";

import { Input } from "@/shared/components/ui/input";

import type { Course } from "#/features/courses/entities/course.entity";
import type { PromotionOverride } from "../../schema";
import { CoursePriceRow } from "./course-price-row";
import type { PromotionScope } from "./scope-picker";

interface Props {
    courses: Course[];
    isLoading: boolean;
    scope: PromotionScope;
    percentBob: number;
    percentUsd: number;
    selectedIds: string[];
    onSelectedIdsChange: (ids: string[]) => void;
    overrides: PromotionOverride[];
    onOverridesChange: (overrides: PromotionOverride[]) => void;
    error?: string;
}

const normalize = (value: string) =>
    value
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase();

/**
 * Lista de cursos con su precio normal → precio con descuento, calculado en vivo.
 * Está en línea (sin popover) para que funcione con mouse y teclado dentro del diálogo.
 */
export const CoursePriceList = ({
    courses,
    isLoading,
    scope,
    percentBob,
    percentUsd,
    selectedIds,
    onSelectedIdsChange,
    overrides,
    onOverridesChange,
    error,
}: Props) => {
    const [search, setSearch] = useState("");
    const appliesToAll = scope === "all";

    const visible = useMemo(() => {
        const term = normalize(search.trim());
        return term ? courses.filter((course) => normalize(course.title).includes(term)) : courses;
    }, [courses, search]);

    const isIncluded = (courseId: string) => appliesToAll || selectedIds.includes(courseId);
    const includedCount = appliesToAll ? courses.length : selectedIds.length;

    const toggle = (courseId: string, checked: boolean) => {
        onSelectedIdsChange(checked ? [...selectedIds, courseId] : selectedIds.filter((id) => id !== courseId));
    };

    const setOverride = (courseId: string, override: PromotionOverride | null) => {
        const rest = overrides.filter((item) => item.courseId !== courseId);
        onOverridesChange(override ? [...rest, override] : rest);
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground" aria-live="polite">
                    {appliesToAll ? (
                        <>Todos los cursos ({courses.length}) tienen descuento</>
                    ) : (
                        <>
                            <span className="font-semibold text-foreground tabular-nums">{includedCount}</span> de {courses.length} cursos
                            elegidos
                        </>
                    )}
                </span>
                {!appliesToAll && courses.length > 0 && (
                    <div className="flex gap-3 text-xs">
                        <button
                            type="button"
                            className="font-medium text-primary underline-offset-4 hover:underline"
                            onClick={() => onSelectedIdsChange(courses.map((course) => course.id))}
                        >
                            Elegir todos
                        </button>
                        <button
                            type="button"
                            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            onClick={() => onSelectedIdsChange([])}
                        >
                            Ninguno
                        </button>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-lg border" data-invalid={!!error || undefined}>
                <div className="relative border-b">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Buscar curso"
                        aria-label="Buscar curso"
                        className="rounded-none border-0 pl-9 shadow-none focus-visible:ring-0"
                    />
                </div>

                <div className="hidden grid-cols-[auto_1fr_6.5rem_6.5rem] gap-3 border-b bg-muted/40 px-3 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:grid">
                    <span className="w-4" />
                    <span>Curso</span>
                    <span className="text-right">Bolivia (Bs)</span>
                    <span className="text-right">Exterior (USD)</span>
                </div>

                {isLoading ? (
                    <p className="p-6 text-center text-sm text-muted-foreground">Cargando cursos…</p>
                ) : visible.length === 0 ? (
                    <p className="p-6 text-center text-sm text-muted-foreground">
                        {courses.length === 0 ? "Aún no hay cursos publicados." : `Ningún curso coincide con “${search}”.`}
                    </p>
                ) : (
                    <ul className="max-h-80 divide-y overflow-y-auto">
                        {visible.map((course) => (
                            <CoursePriceRow
                                key={course.id}
                                course={course}
                                included={isIncluded(course.id)}
                                lockedIncluded={appliesToAll}
                                onToggle={(checked) => toggle(course.id, checked)}
                                percentBob={percentBob}
                                percentUsd={percentUsd}
                                override={overrides.find((item) => item.courseId === course.id)}
                                onOverrideChange={(override) => setOverride(course.id, override)}
                            />
                        ))}
                    </ul>
                )}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
};
