import { Users } from "lucide-react";

import { Spinner } from "#/shared/components/ui/spinner";

import type { Recipient } from "../entities/recipient.entity";

interface Props {
    total: number | null;
    sample: Recipient[];
    isCounting: boolean;
    hasError: boolean;
}

const numberFormat = new Intl.NumberFormat("es-BO");

/** Cuántos lo van a recibir, siempre visible antes de enviar. */
export const RecipientsSummary = ({ total, sample, isCounting, hasError }: Props) => {
    const others = total !== null ? total - sample.length : 0;

    return (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl bg-muted/40 px-5 py-4" aria-live="polite">
            <div className="flex items-baseline gap-3">
                <Users className="size-5 self-center text-primary" aria-hidden />
                <span className="font-mono text-3xl font-semibold tabular-nums">
                    {total === null ? "—" : numberFormat.format(total)}
                </span>
                <span className="text-sm text-muted-foreground">
                    {total === 1 ? "estudiante recibirá este correo" : "estudiantes recibirán este correo"}
                </span>
                {isCounting && <Spinner className="size-4 self-center text-muted-foreground" />}
            </div>

            {hasError ? (
                <p className="text-sm text-destructive">No se pudo contar a los destinatarios. Revisa tu sesión e inténtalo de nuevo.</p>
            ) : total === null ? (
                <p className="text-sm text-muted-foreground">Completa los filtros para ver a quiénes les llega.</p>
            ) : (
                sample.length > 0 && (
                    <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                        {sample.map((recipient) => `${recipient.name} ${recipient.lastName}`).join(", ")}
                        {others > 0 && ` y ${numberFormat.format(others)} más`}
                    </p>
                )
            )}
        </div>
    );
};
