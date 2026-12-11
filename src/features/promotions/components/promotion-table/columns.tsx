"use client";
import type { DataTableColumnDef } from "#/shared/components/data-table/table-features";

import type { Promotion } from "../../entities/promotion.entity";
import { usePromotionStatus } from "../../hooks/use-promotion-status";
import { EditPromotionDialog } from "../promotion-dialogs";

import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { formatDate } from "#/shared/helpers";

type Phase = { label: string; hint: string; variant: "success" | "default" | "destructive" | "outline" };

/** Estado real en la web: combina el interruptor manual con las fechas. */
const getPhase = (promotion: Promotion, now = new Date()): Phase => {
    if (!promotion.isActive) return { label: "Apagada", hint: "No se ve en la web", variant: "outline" };
    if (now < promotion.startsAt) return { label: "Programada", hint: `Empieza ${formatDate(promotion.startsAt)}`, variant: "default" };
    if (now >= promotion.endsAt) return { label: "Vencida", hint: "Ya terminó", variant: "destructive" };
    return { label: "Vigente", hint: "Se ve en la web ahora", variant: "success" };
};

const describeCourses = (promotion: Promotion) => {
    if (promotion.appliesToAll) return "Todos los cursos";
    const titles = promotion.courses.map((course) => course.title);
    const shown = titles.slice(0, 2).join(", ");
    return titles.length > 2 ? `${shown} y ${titles.length - 2} más` : shown || "Sin cursos";
};

/** Estado visible como texto + una acción con nombre propio (sin interruptores ambiguos). */
const StatusCell = ({ promotion }: { promotion: Promotion }) => {
    const { setStatus, isChanging } = usePromotionStatus();
    const phase = getPhase(promotion);
    const next = !promotion.isActive;

    const handleClick = () => {
        const message = next
            ? `¿Activar "${promotion.name}"? Los precios con descuento se mostrarán en la web en pocos minutos.`
            : `¿Apagar "${promotion.name}"? La web volverá a los precios normales.`;
        if (window.confirm(message)) setStatus(promotion.id, next);
    };

    return (
        <div className="flex items-center gap-3">
            <div className="flex min-w-24 flex-col gap-0.5">
                <Badge variant={phase.variant}>
                    <span className="size-1.5 rounded-full bg-current" aria-hidden />
                    {phase.label}
                </Badge>
                <span className="text-[11px] text-muted-foreground">{phase.hint}</span>
            </div>
            <Button size="sm" variant={next ? "default" : "outline"} disabled={isChanging} onClick={handleClick}>
                {next ? "Activar" : "Apagar"}
            </Button>
        </div>
    );
};

export const columns: DataTableColumnDef<Promotion>[] = [
    {
        meta: { name: "Promoción" },
        header: "Promoción",
        cell: ({ row }) => (
            <div className="flex max-w-72 flex-col">
                <span className="font-medium">{row.original.name}</span>
                <span className="truncate text-xs text-muted-foreground" title={describeCourses(row.original)}>
                    {describeCourses(row.original)}
                </span>
            </div>
        ),
    },
    {
        meta: { name: "Descuento" },
        header: "Descuento",
        cell: ({ row }) => (
            <span className="tabular-nums">
                Bs −{row.original.percentBob}% · USD −{row.original.percentUsd}%
            </span>
        ),
    },
    {
        meta: { name: "Vigencia" },
        header: "Vigencia",
        cell: ({ row }) => (
            <span className="text-sm">
                {formatDate(row.original.startsAt)} → {formatDate(row.original.endsAt)}
            </span>
        ),
    },
    {
        meta: { name: "Estado" },
        header: "Estado",
        cell: ({ row }) => <StatusCell promotion={row.original} />,
    },
    {
        meta: { name: "Acciones" },
        id: "actions",
        header: "",
        cell: ({ row }) => <EditPromotionDialog promotion={row.original} />,
    },
];
