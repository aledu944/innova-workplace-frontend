import { CircleCheck, CircleX, FlaskConical, Send } from "lucide-react";

import { Button } from "#/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "#/shared/components/ui/dialog";
import { Progress } from "#/shared/components/ui/progress";
import { Spinner } from "#/shared/components/ui/spinner";

import type { SendState } from "../hooks/use-send-mass-email";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    total: number;
    subject: string;
    templateLabel: string;
    audienceLabel: string;
    dryRun: boolean;
    state: SendState;
    onConfirm: () => void;
    onCancel: () => void;
}

const numberFormat = new Intl.NumberFormat("es-BO");

const Stat = ({ label, value, tone }: { label: string; value: number; tone?: "success" | "danger" }) => (
    <div className="flex flex-col gap-0.5 rounded-lg bg-muted/40 px-4 py-3">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span
            className={
                tone === "success"
                    ? "font-mono text-2xl font-semibold text-emerald-400 tabular-nums"
                    : tone === "danger"
                      ? "font-mono text-2xl font-semibold text-red-400 tabular-nums"
                      : "font-mono text-2xl font-semibold tabular-nums"
            }
        >
            {numberFormat.format(value)}
        </span>
    </div>
);

/** Confirmación → progreso por lotes → resultado, en un solo diálogo que no se cierra a medio envío. */
export const SendEmailDialog = ({
    open,
    onOpenChange,
    total,
    subject,
    templateLabel,
    audienceLabel,
    dryRun,
    state,
    onConfirm,
    onCancel,
}: Props) => {
    const isSending = state.status === "sending";
    const percent = "total" in state && state.total > 0 ? Math.round((state.processed / state.total) * 100) : 0;

    return (
        <Dialog open={open} onOpenChange={(next) => !isSending && onOpenChange(next)}>
            <DialogContent
                showCloseButton={!isSending}
                onEscapeKeyDown={(event) => isSending && event.preventDefault()}
                onInteractOutside={(event) => isSending && event.preventDefault()}
            >
                {state.status === "idle" && (
                    <>
                        <DialogHeader>
                            <DialogTitle>
                                ¿Enviar a {numberFormat.format(total)} {total === 1 ? "estudiante" : "estudiantes"}?
                            </DialogTitle>
                            <DialogDescription>Una vez enviado no se puede deshacer.</DialogDescription>
                        </DialogHeader>
                        <dl className="grid grid-cols-[6rem_1fr] gap-x-3 gap-y-2 rounded-lg border p-4 text-sm">
                            <dt className="text-muted-foreground">Asunto</dt>
                            <dd className="font-medium">{subject}</dd>
                            <dt className="text-muted-foreground">Plantilla</dt>
                            <dd>{templateLabel}</dd>
                            <dt className="text-muted-foreground">Audiencia</dt>
                            <dd>{audienceLabel}</dd>
                        </dl>
                        {dryRun && (
                            <p className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-300">
                                <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
                                Modo prueba: no se enviará ningún correo real, solo se registrará en el log del servidor.
                            </p>
                        )}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Volver a revisar
                            </Button>
                            <Button type="button" onClick={onConfirm}>
                                <Send aria-hidden />
                                Enviar a {numberFormat.format(total)}
                            </Button>
                        </DialogFooter>
                    </>
                )}

                {state.status === "sending" && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Spinner className="size-4" /> Enviando correos…
                            </DialogTitle>
                            <DialogDescription>
                                Se envían en lotes de hasta 100. No cierres esta pestaña hasta que termine.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col gap-2" aria-live="polite">
                            <Progress value={percent} aria-label="Progreso del envío" />
                            <p className="font-mono text-sm text-muted-foreground tabular-nums">
                                {numberFormat.format(state.processed)} de {numberFormat.format(state.total)} · {percent}%
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Stat label="Enviados" value={state.sent} tone="success" />
                            <Stat label="Fallidos" value={state.failed} tone={state.failed ? "danger" : undefined} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onCancel}>
                                Detener después de este lote
                            </Button>
                        </DialogFooter>
                    </>
                )}

                {(state.status === "done" || state.status === "error") && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                {state.status === "error" || state.failed > 0 ? (
                                    <CircleX className="size-5 text-red-400" aria-hidden />
                                ) : (
                                    <CircleCheck className="size-5 text-emerald-400" aria-hidden />
                                )}
                                {state.status === "error"
                                    ? "El envío se interrumpió"
                                    : state.cancelled
                                      ? "Envío detenido"
                                      : state.dryRun
                                        ? "Prueba terminada"
                                        : "Envío terminado"}
                            </DialogTitle>
                            <DialogDescription>
                                {state.status === "error"
                                    ? state.message
                                    : state.dryRun
                                      ? "Modo prueba: los correos se registraron en el log, no se enviaron."
                                      : "Quedó registrado en el historial de envíos."}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid grid-cols-2 gap-3">
                            <Stat label={state.status === "done" && state.dryRun ? "Simulados" : "Enviados"} value={state.sent} tone="success" />
                            <Stat label="Fallidos" value={state.failed} tone={state.failed ? "danger" : undefined} />
                        </div>
                        {state.failures.length > 0 && (
                            <div className="max-h-40 overflow-y-auto rounded-lg border p-3">
                                <p className="mb-2 text-xs font-medium text-muted-foreground">Correos que fallaron</p>
                                <ul className="flex flex-col gap-1 text-xs">
                                    {state.failures.map((failure, index) => (
                                        <li key={`${failure.email}-${index}`} className="flex justify-between gap-3">
                                            <span className="truncate font-mono">{failure.email}</span>
                                            <span className="text-right text-muted-foreground">{failure.reason}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <DialogFooter>
                            <Button type="button" onClick={() => onOpenChange(false)}>
                                Listo
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};
