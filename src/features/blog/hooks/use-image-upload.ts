import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { uploadBlogImage } from "../server/upload-blog-image";

export const useImageUpload = () => {
    const mutation = useMutation({
        mutationFn: uploadBlogImage,
        onError: () => toast.error("No se pudo subir la imagen. Revisa tu conexión y vuelve a intentar."),
    });

    const upload = async (file: File) => {
        const data = new FormData();
        data.append("file", file);
        const result = await mutation.mutateAsync({ data });
        if (result.error) toast.error(result.error);
        return result.url;
    };

    return { upload, isUploading: mutation.isPending };
};
