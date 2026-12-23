import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCertificate } from "../server/create-certificate";
import type { Enrollment } from "../entities/enrollment.entity";
import { dashboardQueries } from "#/features/dashboard/queries/dashboard.queries";
import { enrollmentsQueries } from "../queries/enrollments.queries";
import { toast } from "sonner";



export const useCreateCertificate = (enrollment: Enrollment) => {

    const queryClient = useQueryClient();

    const { mutateAsync, isPending } = useMutation({
        mutationFn: createCertificate,
        onSuccess: ({ error }) => {
            if (error) {
                toast.error(error);
                return;
            }

            toast.success('Certificado generado correctamente');
            return Promise.all([
                queryClient.invalidateQueries({ queryKey: enrollmentsQueries.all }),
                queryClient.invalidateQueries({ queryKey: dashboardQueries.all }),
            ]);
        }

    })

    const handleCreateCertificate = async () => {
        await mutateAsync({ data: { enrollmentId: enrollment.id } })
    }


    return {
        handleCreateCertificate,
        isPending,
    }


}