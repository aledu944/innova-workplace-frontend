import { useRef } from "react";
import { ImageUpIcon } from "lucide-react";

import { useImageUpload } from "../hooks/use-image-upload";
import { Button } from "#/shared/components/ui/button";
import { Spinner } from "#/shared/components/ui/spinner";

interface Props {
    label: string;
    onUploaded: (url: string) => void;
}

export const ImageButton = ({ label, onUploaded }: Props) => {
    const input = useRef<HTMLInputElement>(null);
    const { upload, isUploading } = useImageUpload();

    return (
        <>
            <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={async (event) => {
                    const file = event.target.files?.[0];
                    // Permite volver a elegir el mismo archivo.
                    event.target.value = "";
                    if (!file) return;
                    const url = await upload(file);
                    if (url) onUploaded(url);
                }}
            />
            <Button type="button" variant="outline" size="sm" disabled={isUploading} onClick={() => input.current?.click()}>
                {isUploading ? <Spinner /> : <ImageUpIcon className="size-4" />}
                {isUploading ? "Subiendo…" : label}
            </Button>
        </>
    );
};
