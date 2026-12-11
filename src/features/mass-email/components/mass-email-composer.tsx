import { Send, Wand2 } from "lucide-react";

import { Button } from "#/shared/components/ui/button";

import { useEmailPreview } from "../hooks/use-email-preview";
import { useMassEmailComposer } from "../hooks/use-mass-email-composer";
import { AudiencePicker } from "./audience-picker";
import { ContentEditor } from "./content-editor";
import { EmailPreview } from "./email-preview";
import { RecipientsSummary } from "./recipients-summary";
import { SendEmailDialog } from "./send-email-dialog";
import { StepSection } from "./step-section";
import { TemplateFields } from "./template-fields";
import { TemplateGallery } from "./template-gallery";

interface Props {
    portalUrl: string;
    from: string;
    dryRun: boolean;
}

const numberFormat = new Intl.NumberFormat("es-BO");

export const MassEmailComposer = ({ portalUrl, from, dryRun }: Props) => {
    const composer = useMassEmailComposer();
    const { form, recipients, preview, send } = composer;
    const previewRecipient = preview.recipients[preview.index];
    const rendered = useEmailPreview(composer.composition, previewRecipient, portalUrl);
    const total = recipients.total ?? 0;

    return (
        <form onSubmit={send.requestSend} noValidate className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
            <div className="flex min-w-0 flex-col gap-6">
                <StepSection step={1} title="Destinatarios" description="A quiénes les llega. El conteo se actualiza con cada filtro.">
                    <div className="flex flex-col gap-6">
                        <AudiencePicker form={form} findCourse={composer.sources.findCourse} />
                        <RecipientsSummary
                            total={recipients.total}
                            sample={recipients.sample}
                            isCounting={recipients.isCounting}
                            hasError={Boolean(recipients.error)}
                        />
                    </div>
                </StepSection>

                <StepSection
                    step={2}
                    title="Plantilla"
                    description="Punto de partida: puedes editar todo en el paso siguiente."
                    aside={
                        composer.suggestion && (
                            <Button type="button" variant="outline" size="sm" onClick={composer.applySuggestedAudience}>
                                <Wand2 aria-hidden />
                                Usar audiencia sugerida: {composer.suggestion.label}
                            </Button>
                        )
                    }
                >
                    <div className="flex flex-col gap-6">
                        <TemplateGallery value={composer.template.key} onSelect={composer.selectTemplate} />
                        <TemplateFields
                            form={form}
                            promotions={composer.sources.promotions}
                            findCourse={composer.sources.findCourse}
                            findPromotion={composer.sources.findPromotion}
                        />
                    </div>
                </StepSection>

                <StepSection step={3} title="Contenido" description="Asunto, mensaje y botón. Las variables se completan por estudiante.">
                    <ContentEditor form={form} />
                </StepSection>

                <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card/95 px-5 py-4 shadow-xl backdrop-blur">
                    <p className="text-sm text-muted-foreground">
                        {recipients.total === null ? (
                            "Completa los destinatarios para continuar."
                        ) : (
                            <>
                                <span className="font-mono font-semibold text-foreground tabular-nums">{numberFormat.format(total)}</span>{" "}
                                {total === 1 ? "destinatario" : "destinatarios"} · {composer.template.label}
                            </>
                        )}
                    </p>
                    <Button type="submit" disabled={!total || send.state.status === "sending"}>
                        <Send aria-hidden />
                        {dryRun ? "Probar envío" : "Revisar y enviar"}
                    </Button>
                </div>
            </div>

            <aside className="min-w-0 xl:sticky xl:top-6 xl:h-[calc(100vh-3rem)]" aria-label="Vista previa">
                <EmailPreview
                    html={rendered.html}
                    subject={rendered.subject}
                    from={from}
                    recipients={preview.recipients}
                    recipientIndex={preview.index}
                    onRecipientIndexChange={preview.setIndex}
                    isExampleRecipient={preview.isExample}
                    unknownVariables={rendered.unknownVariables}
                />
            </aside>

            <SendEmailDialog
                open={send.isDialogOpen}
                onOpenChange={send.onDialogOpenChange}
                total={total}
                subject={composer.composition.subject}
                templateLabel={composer.template.label}
                audienceLabel={composer.audienceLabel}
                dryRun={dryRun}
                state={send.state}
                onConfirm={send.confirmSend}
                onCancel={send.cancel}
            />
        </form>
    );
};
