import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { massEmailQueries } from "../queries/mass-email.queries";
import type { EmailComposition } from "../schemas/email-composition.schema";
import type { RecipientFiltersQuery } from "../schemas/recipient-filters.schema";
import { recordCampaign } from "../server/record-campaign";
import { sendMassEmailBatch } from "../server/send-mass-email-batch";

export interface SendFailure {
    email: string;
    reason: string;
}

interface Progress {
    total: number;
    processed: number;
    sent: number;
    failed: number;
}

export type SendState =
    | { status: "idle" }
    | ({ status: "sending" } & Progress)
    | ({ status: "done"; failures: SendFailure[]; dryRun: boolean; cancelled: boolean } & Progress)
    | ({ status: "error"; message: string; failures: SendFailure[] } & Progress);

interface StartInput {
    filters: RecipientFiltersQuery;
    composition: EmailComposition;
    total: number;
}

/** Pausa entre lotes para no pasar el límite de peticiones por segundo de Resend. */
const BATCH_PAUSE_MS = 600;
const MAX_LISTED_FAILURES = 50;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Envío masivo por lotes: llama a `sendMassEmailBatch` con el cursor hasta agotar
 * los destinatarios, acumula el progreso y al final guarda el envío en el historial.
 */
export const useSendMassEmail = () => {
    const queryClient = useQueryClient();
    const [state, setState] = useState<SendState>({ status: "idle" });
    const cancelRequested = useRef(false);
    // useServerFn: si la sesión venció, el redirect al login lo resuelve el router.
    const sendBatch = useServerFn(sendMassEmailBatch);
    const saveCampaign = useServerFn(recordCampaign);

    const start = async ({ filters, composition, total }: StartInput) => {
        cancelRequested.current = false;
        const runId = crypto.randomUUID();
        const progress: Progress = { total, processed: 0, sent: 0, failed: 0 };
        const failures: SendFailure[] = [];
        let cursor: string | null = null;
        let dryRun = false;
        let errorMessage: string | null = null;

        setState({ status: "sending", ...progress });

        do {
            let result: Awaited<ReturnType<typeof sendBatch>>;
            try {
                result = await sendBatch({ data: { runId, filters, cursor, composition } });
            } catch (error) {
                errorMessage = error instanceof Error ? error.message : "Se perdió la conexión con el servidor";
                break;
            }
            // Sin resultado: la sesión venció y `useServerFn` ya está llevando al login.
            if (!result) {
                errorMessage = "Tu sesión expiró";
                break;
            }
            const { data, error } = result;

            if (error || !data) {
                errorMessage = error ?? "No se pudo enviar el lote";
                break;
            }

            progress.processed += data.processed;
            progress.sent += data.sent;
            progress.failed += data.failures.length;
            // El total pudo cambiar desde el conteo (alguien se inscribió entretanto).
            progress.total = Math.max(progress.total, progress.processed);
            failures.push(...data.failures.slice(0, MAX_LISTED_FAILURES - failures.length));
            dryRun = data.dryRun;
            cursor = data.nextCursor;

            setState({ status: "sending", ...progress });

            if (cursor && !dryRun) await sleep(BATCH_PAUSE_MS);
        } while (cursor && !cancelRequested.current);

        const cancelled = cancelRequested.current && cursor !== null;

        // Se registra incluso si se canceló o falló a medias: lo enviado, enviado está.
        if (progress.processed > 0) {
            const saved = await saveCampaign({
                data: {
                    subject: composition.subject,
                    template: composition.template,
                    filters,
                    totalRecipients: progress.processed,
                    sentCount: progress.sent,
                    failedCount: progress.failed,
                    dryRun,
                },
            });
            if (saved?.error) toast.error(`El envío terminó, pero no se guardó en el historial: ${saved.error}`);
            await queryClient.invalidateQueries({ queryKey: massEmailQueries.campaigns() });
        }

        setState(
            errorMessage
                ? { status: "error", message: errorMessage, failures, ...progress }
                : { status: "done", failures, dryRun, cancelled, ...progress },
        );
    };

    return {
        state,
        isSending: state.status === "sending",
        start,
        cancel: () => {
            cancelRequested.current = true;
        },
        reset: () => setState({ status: "idle" }),
    };
};
