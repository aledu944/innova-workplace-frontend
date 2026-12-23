import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import type { BlogPost } from "../entities/blog-post.entity";
import { toBlogPostForm } from "../mappers/blog-post.mapper";
import { blogQueries } from "../queries/blog.queries";
import { blogPostSchema, type BlogPostInput } from "../schema";
import { publishBlogPost, saveBlogPost, unpublishBlogPost } from "../server/blog-actions";

export const useBlogEditor = (post?: BlogPost) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isWorking, setIsWorking] = useState(false);

    const editorForm = useForm<BlogPostInput>({
        resolver: zodResolver(blogPostSchema),
        defaultValues: toBlogPostForm(post),
    });
    const { isDirty } = editorForm.formState;

    useBlocker({
        shouldBlockFn: () => {
            // Se lee del formulario: tras guardar aún no hubo un nuevo render.
            if (!editorForm.control._formState.isDirty) return false;
            return !window.confirm("Tienes cambios sin guardar. ¿Salir de todos modos?");
        },
        enableBeforeUnload: () => isDirty,
    });

    const save = useMutation({ mutationFn: saveBlogPost });
    const refresh = () => queryClient.invalidateQueries({ queryKey: blogQueries.all });

    /** Guarda y, si se pide, publica o despublica. Un fallo deja el texto intacto. */
    const run = (values: BlogPostInput, after?: { publishedAt?: string } | "unpublish") => async () => {
        setIsWorking(true);
        try {
            const saved = await save.mutateAsync({ data: { id: post?.id, values } });
            if (!saved.data) {
                toast.error(String(saved.error));
                return;
            }
            const { id, slug } = saved.data;
            editorForm.reset({ ...values, slug });

            const result =
                after === "unpublish" ? await unpublishBlogPost({ data: id })
                : after ? await publishBlogPost({ data: { id, publishedAt: after.publishedAt } })
                : null;

            if (result?.error) toast.error(`Se guardó, pero no se publicó: ${String(result.error)}`);
            else if (after === "unpublish") toast.success("Artículo despublicado");
            else if (after) toast.success(after.publishedAt && new Date(after.publishedAt) > new Date() ? "Publicación programada" : "Artículo publicado");
            else toast.success("Cambios guardados");

            await refresh();
            if (!post) await navigate({ to: "/admin/blog/$postId", params: { postId: id }, search: DEFAULT_LIST_SEARCH, replace: true });
        } catch {
            toast.error("No se pudo guardar. Revisa tu conexión y vuelve a intentar.");
        } finally {
            setIsWorking(false);
        }
    };

    const handleSave = editorForm.handleSubmit((values) => run(values)());
    const handlePublish = (publishedAt?: string) => editorForm.handleSubmit((values) => run(values, { publishedAt })())();
    const handleUnpublish = () => editorForm.handleSubmit((values) => run(values, "unpublish")())();

    return { editorForm, handleSave, handlePublish, handleUnpublish, isWorking };
};
