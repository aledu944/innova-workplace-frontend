import { useState } from "react";
import { ChevronLeft, ChevronRight, Monitor, Smartphone, TriangleAlert } from "lucide-react";

import { Button } from "#/shared/components/ui/button";
import { cn } from "#/shared/lib/utils";

import type { Recipient } from "../entities/recipient.entity";

interface Props {
    html: string;
    subject: string;
    from: string;
    recipients: Recipient[];
    recipientIndex: number;
    onRecipientIndexChange: (index: number) => void;
    isExampleRecipient: boolean;
    unknownVariables: string[];
}

/**
 * Vista previa con forma de cliente de correo: el HTML es exactamente el que se envía,
 * personalizado para el destinatario elegido.
 */
export const EmailPreview = ({
    html,
    subject,
    from,
    recipients,
    recipientIndex,
    onRecipientIndexChange,
    isExampleRecipient,
    unknownVariables,
}: Props) => {
    const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
    const recipient = recipients[recipientIndex] ?? recipients[0];
    const canBrowse = recipients.length > 1;

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-lg">
            <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
                <span className="flex items-center gap-1.5" aria-hidden>
                    <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                </span>
                <span className="text-xs font-medium text-muted-foreground">Vista previa en vivo</span>
                <div className="flex items-center gap-1" role="group" aria-label="Ancho de la vista previa">
                    <Button
                        type="button"
                        size="icon-sm"
                        variant={device === "desktop" ? "secondary" : "ghost"}
                        aria-pressed={device === "desktop"}
                        aria-label="Escritorio"
                        onClick={() => setDevice("desktop")}
                    >
                        <Monitor />
                    </Button>
                    <Button
                        type="button"
                        size="icon-sm"
                        variant={device === "mobile" ? "secondary" : "ghost"}
                        aria-pressed={device === "mobile"}
                        aria-label="Celular"
                        onClick={() => setDevice("mobile")}
                    >
                        <Smartphone />
                    </Button>
                </div>
            </div>

            <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1.5 border-b px-5 py-4 text-sm">
                <dt className="text-muted-foreground">De</dt>
                <dd className="truncate">{from}</dd>
                <dt className="text-muted-foreground">Para</dt>
                <dd className="flex min-w-0 items-center gap-1">
                    <span className="truncate">
                        {recipient ? `${recipient.name} ${recipient.lastName} <${recipient.email}>` : "—"}
                    </span>
                    {isExampleRecipient && <span className="shrink-0 text-xs text-muted-foreground">(ejemplo)</span>}
                    {canBrowse && (
                        <span className="ml-auto flex shrink-0 items-center gap-0.5">
                            <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Destinatario anterior"
                                onClick={() => onRecipientIndexChange((recipientIndex - 1 + recipients.length) % recipients.length)}
                            >
                                <ChevronLeft />
                            </Button>
                            <span className="font-mono text-xs text-muted-foreground tabular-nums">
                                {recipientIndex + 1}/{recipients.length}
                            </span>
                            <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Destinatario siguiente"
                                onClick={() => onRecipientIndexChange((recipientIndex + 1) % recipients.length)}
                            >
                                <ChevronRight />
                            </Button>
                        </span>
                    )}
                </dd>
                <dt className="text-muted-foreground">Asunto</dt>
                <dd className={cn("font-semibold", !subject && "font-normal text-muted-foreground italic")}>
                    {subject || "Sin asunto"}
                </dd>
            </dl>

            {unknownVariables.length > 0 && (
                <p role="alert" className="flex items-start gap-2 border-b bg-amber-500/10 px-5 py-2.5 text-xs text-amber-300">
                    <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                    <span>
                        Variables desconocidas: {unknownVariables.map((name) => `{{${name}}}`).join(", ")}. Se enviarían tal cual.
                    </span>
                </p>
            )}

            <div className="flex flex-1 justify-center overflow-hidden bg-[#0b1018]">
                <iframe
                    title="Vista previa del correo"
                    srcDoc={html}
                    sandbox=""
                    className={cn(
                        "h-full min-h-[560px] w-full border-0 transition-[max-width] duration-300",
                        device === "mobile" ? "max-w-[380px] border-x border-border" : "max-w-full",
                    )}
                />
            </div>
        </div>
    );
};
