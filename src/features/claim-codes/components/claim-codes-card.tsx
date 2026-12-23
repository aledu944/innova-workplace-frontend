import { useQuery } from "@tanstack/react-query";
import { CopyIcon, MailCheckIcon, MailXIcon } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { claimCodesQueries } from "../queries/claim-codes.queries";

const timeFormat = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit" });

const copy = async (code: string) => {
    try {
        await navigator.clipboard.writeText(code);
        toast.success("Código copiado");
    } catch {
        toast.error("No se pudo copiar. Selecciona el código y cópialo a mano.");
    }
};

/** Solo aparece cuando alguien está activando una cuenta creada desde el panel. */
export const ClaimCodesCard = () => {
    const { data: codes } = useQuery(claimCodesQueries.pending());

    if (!codes?.length) return null;

    return (
        <Card>
            <CardContent className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold">Códigos de verificación pendientes</h2>
                    <p className="text-sm text-muted-foreground">
                        Si el correo no le llegó, confirma que es la persona y pásale el código.
                    </p>
                </div>
                <ul className="divide-y">
                    {codes.map((item) => (
                        <li key={item.studentId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                                <p className="font-medium">{item.studentName}</p>
                                <p className="truncate text-sm text-muted-foreground">
                                    {item.email}
                                    {item.phone && ` · ${item.phone}`}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                {item.emailSent ? (
                                    <Badge variant="success"><MailCheckIcon /> Correo enviado</Badge>
                                ) : (
                                    <Badge variant="warning"><MailXIcon /> Correo no enviado</Badge>
                                )}
                                {item.locked && <Badge variant="destructive">Intentos agotados</Badge>}
                                <span className="text-sm text-muted-foreground">Vence {timeFormat.format(item.expiresAt)}</span>
                                <code className="text-xl font-bold tracking-[0.3em] tabular-nums">{item.code}</code>
                                <Button variant="outline" size="icon-sm" onClick={() => copy(item.code)} aria-label={`Copiar el código de ${item.studentName}`}>
                                    <CopyIcon />
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
};
