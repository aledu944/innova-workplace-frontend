import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { dashboardQueries } from "#/features/dashboard/queries/dashboard.queries";
import type { Enrollment } from "../entities/enrollment.entity";
import { enrollmentsQueries } from "../queries/enrollments.queries";
import { certificateFormSchema, type CertificateFormValues } from "../schema";
import { createCertificate } from "../server/create-certificate";
import { updateCertificate } from "../server/update-certificate";

/** Emite el certificado de una inscripción o, si ya lo tiene, corrige su tipo y firma. */
export const useCertificateForm = (enrollment: Enrollment, onDone: () => void) => {
    const queryClient = useQueryClient();
    const { certificate } = enrollment;

    // Al emitir no hay tipo marcado: quien emite lo elige a conciencia.
    const form = useForm<CertificateFormValues>({
        resolver: zodResolver(certificateFormSchema),
        defaultValues: { type: certificate?.type, instructorId: certificate?.instructorId ?? null },
    });

    const { mutate, isPending } = useMutation({
        mutationFn: async (values: CertificateFormValues) => {
            if (certificate) {
                const { error } = await updateCertificate({ data: { certificateId: certificate.id, ...values } });
                return { error, emailSent: null };
            }
            const { data, error } = await createCertificate({ data: { enrollmentId: enrollment.id, ...values } });
            return { error, emailSent: data?.emailSent ?? null };
        },
        onSuccess: async ({ error, emailSent }) => {
            if (error) {
                toast.error(error);
                return;
            }
            if (emailSent === false) {
                toast.warning("Certificado generado, pero no se envió el correo: falta RESEND_API_KEY");
            } else {
                toast.success(certificate ? "Certificado actualizado" : "Certificado generado correctamente");
            }
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: enrollmentsQueries.all }),
                queryClient.invalidateQueries({ queryKey: dashboardQueries.all }),
            ]);
            onDone();
        },
        onError: () => toast.error("No se pudo guardar el certificado. Revisa tu conexión y vuelve a intentar."),
    });

    return { form, handleSubmit: form.handleSubmit((values) => mutate(values)), isPending };
};
