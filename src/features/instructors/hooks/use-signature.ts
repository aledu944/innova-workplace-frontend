import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { Instructor } from "../entities/instructor.entity";
import { instructorsQueries } from "../queries/instructors.queries";
import { updateSignature } from "../server/update-signature";
import { prepareSignature } from "../utils/prepare-signature";

/** La firma se guarda aparte del formulario, en cuanto se confirma la vista previa. */
export const useSignature = (instructor: Instructor) => {
    const queryClient = useQueryClient();
    const [preview, setPreview] = useState<string | null>(null);

    const { mutate, isPending } = useMutation({
        mutationFn: (signature: string | null) => updateSignature({ data: { id: instructor.id, signature } }),
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "No se pudo guardar la firma");
                return;
            }
            toast.success(data.message);
            await queryClient.invalidateQueries({ queryKey: instructorsQueries.all });
            setPreview(null);
        },
        onError: () => toast.error("No se pudo guardar la firma. Revisa tu conexión y vuelve a intentar."),
    });

    const handleFile = async (file: File | undefined) => {
        if (!file) return;
        try {
            setPreview(await prepareSignature(file));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "No se pudo leer la imagen");
        }
    };

    return {
        preview,
        isPending,
        handleFile,
        handleSave: () => preview && mutate(preview),
        handleDiscard: () => setPreview(null),
        handleRemove: () => mutate(null),
    };
};
