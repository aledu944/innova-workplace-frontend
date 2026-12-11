import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";

import { CampaignHistory } from "#/features/mass-email/components/campaign-history";
import { MassEmailComposer } from "#/features/mass-email/components/mass-email-composer";
import { massEmailQueries } from "#/features/mass-email/queries/mass-email.queries";
import { PageHeader } from "#/shared/components/page-header";
import { Badge } from "#/shared/components/ui/badge";

export const Route = createFileRoute("/admin/emails/")({
    component: RouteComponent,
    loader: ({ context }) => context.queryClient.ensureQueryData(massEmailQueries.settings()),
});

function RouteComponent() {
    const { data: settings } = useSuspenseQuery(massEmailQueries.settings());

    return (
        <>
            <PageHeader
                title="Correo masivo"
                description="Elige a quiénes, parte de una plantilla y revisa cómo le llega a cada estudiante antes de enviar."
                breadcrumbs={[{ label: "Comercial" }, { label: "Correo masivo" }]}
                actions={
                    settings.dryRun && (
                        <Badge variant="warning" className="px-3 py-1 text-sm" title="MASS_EMAIL_DRY_RUN=true o falta RESEND_API_KEY">
                            <FlaskConical aria-hidden /> Modo prueba: no se envían correos reales
                        </Badge>
                    )
                }
            />

            <section className="pb-12">
                <div className="container">
                    <MassEmailComposer portalUrl={settings.portalUrl} from={settings.from} dryRun={settings.dryRun} />
                </div>
            </section>

            <section aria-labelledby="campaign-history" className="pb-8">
                <div className="container flex flex-col gap-4">
                    <div>
                        <h2 id="campaign-history" className="text-lg font-semibold">
                            Historial de envíos
                        </h2>
                        <p className="text-sm text-muted-foreground">Cada envío masivo, con cuántos llegaron y cuántos fallaron.</p>
                    </div>
                    <CampaignHistory />
                </div>
            </section>
        </>
    );
}
