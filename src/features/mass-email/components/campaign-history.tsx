import { ChevronLeft, ChevronRight, MailIcon } from "lucide-react";

import { EmptyState } from "#/shared/components/empty-state";

import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Spinner } from "#/shared/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/shared/components/ui/table";

import { EMAIL_TEMPLATES } from "../constants/email-templates";
import { useCampaigns } from "../hooks/use-campaigns";

const dateTimeFormat = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" });
const numberFormat = new Intl.NumberFormat("es-BO");

export const CampaignHistory = () => {
    const { campaigns, meta, isLoading, error, setPage } = useCampaigns();

    if (isLoading) {
        return (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                <Spinner className="size-4" /> Cargando historial…
            </div>
        );
    }

    if (error) {
        return <p className="py-8 text-sm text-destructive">No se pudo cargar el historial de envíos.</p>;
    }

    if (!campaigns.length) {
        return (
            <div className="rounded-xl border border-dashed">
                <EmptyState
                    icon={MailIcon}
                    title="Todavía no hay envíos"
                    description="Cuando envíes tu primer correo masivo aparecerá aquí, con cuántos llegaron y cuántos fallaron."
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-xl border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Asunto</TableHead>
                            <TableHead>Plantilla</TableHead>
                            <TableHead>Audiencia</TableHead>
                            <TableHead className="text-right">Enviados</TableHead>
                            <TableHead className="text-right">Fallidos</TableHead>
                            <TableHead>Por</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {campaigns.map((campaign) => (
                            <TableRow key={campaign.id}>
                                <TableCell className="whitespace-nowrap text-muted-foreground">
                                    {dateTimeFormat.format(campaign.createdAt)}
                                </TableCell>
                                <TableCell className="max-w-72">
                                    <span className="flex items-center gap-2">
                                        <span className="truncate font-medium">{campaign.subject}</span>
                                        {campaign.dryRun && <Badge variant="warning">Prueba</Badge>}
                                    </span>
                                </TableCell>
                                <TableCell>{campaign.template ? EMAIL_TEMPLATES[campaign.template].label : "—"}</TableCell>
                                <TableCell className="text-muted-foreground">{campaign.audienceLabel}</TableCell>
                                <TableCell className="text-right font-mono tabular-nums">
                                    {numberFormat.format(campaign.sentCount)}
                                    <span className="text-muted-foreground">/{numberFormat.format(campaign.totalRecipients)}</span>
                                </TableCell>
                                <TableCell className="text-right font-mono tabular-nums">
                                    {campaign.failedCount ? (
                                        <span className="text-red-400">{numberFormat.format(campaign.failedCount)}</span>
                                    ) : (
                                        <span className="text-muted-foreground">0</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-muted-foreground">{campaign.sentBy}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {meta.lastPage > 1 && (
                <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
                    <span>
                        Página {meta.page} de {meta.lastPage}
                    </span>
                    <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label="Página anterior"
                        disabled={meta.page <= 1}
                        onClick={() => setPage(meta.page - 1)}
                    >
                        <ChevronLeft />
                    </Button>
                    <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label="Página siguiente"
                        disabled={meta.page >= meta.lastPage}
                        onClick={() => setPage(meta.page + 1)}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            )}
        </div>
    );
};
