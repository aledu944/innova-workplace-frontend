import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { BlogPostSummary } from "../entities/blog-post.entity";
import { blogQueries } from "../queries/blog.queries";
import { deleteBlogPost } from "../server/blog-actions";
import { PostStatus } from "./post-status";

import { DataTable } from "#/shared/components/data-table/data-table";
import type { DataTableColumnDef } from "#/shared/components/data-table/table-features";
import { Button } from "#/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "#/shared/components/ui/dialog";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatDate } from "#/shared/helpers";
import type { PaginationMeta } from "#/shared/types/pagination";

interface Props {
    posts: BlogPostSummary[];
    meta: PaginationMeta;
    isFiltered: boolean;
    onClearFilters: () => void;
}

const NewPostButton = () => (
    <Button asChild>
        <Link to="/admin/blog/new" search={DEFAULT_LIST_SEARCH}>
            <PlusIcon className="size-4" />
            Escribir artículo
        </Link>
    </Button>
);

export const PostList = ({ posts, meta, isFiltered, onClearFilters }: Props) => {
    const queryClient = useQueryClient();
    const [toDelete, setToDelete] = useState<BlogPostSummary | null>(null);
    const remove = useMutation({
        mutationFn: deleteBlogPost,
        onSuccess: async ({ error }) => {
            if (error) {
                toast.error(String(error));
                return;
            }
            toast.success("Artículo eliminado");
            setToDelete(null);
            await queryClient.invalidateQueries({ queryKey: blogQueries.all });
        },
        onError: () => toast.error("No se pudo eliminar. Vuelve a intentar."),
    });

    const columns: DataTableColumnDef<BlogPostSummary>[] = [
        {
            id: "title",
            header: "Artículo",
            meta: { name: "Artículo" },
            cell: ({ row: { original: post } }) => (
                <div className="flex items-center gap-3">
                    {post.coverUrl && <img src={post.coverUrl} alt="" className="hidden aspect-video w-24 shrink-0 rounded-md object-cover sm:block" />}
                    <div className="min-w-0">
                        <Link to="/admin/blog/$postId" params={{ postId: post.id }} search={DEFAULT_LIST_SEARCH} className="font-medium hover:text-primary-bright hover:underline">
                            {post.title}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">/blog/{post.slug}</p>
                    </div>
                </div>
            ),
        },
        { id: "status", header: "Estado", meta: { name: "Estado" }, cell: ({ row }) => <PostStatus post={row.original} /> },
        {
            id: "updated",
            header: "Editado",
            meta: { name: "Editado" },
            cell: ({ row }) => <span className="text-sm">{formatDate(row.original.updatedAt)}</span>,
        },
        {
            id: "actions",
            header: "",
            cell: ({ row }) => (
                <Button variant="ghost" size="icon" aria-label={`Eliminar ${row.original.title}`} onClick={() => setToDelete(row.original)}>
                    <Trash2Icon className="size-4" />
                </Button>
            ),
        },
    ];

    return (
        <>
            <DataTable
                title="Artículos"
                data={posts}
                columns={columns}
                meta={meta}
                actions={<NewPostButton />}
                searchPlaceholder="Buscar por título"
                isFiltered={isFiltered}
                onClearFilters={onClearFilters}
                empty={{ title: "Aún no hay artículos", description: "Escribe el primero: se guarda como borrador hasta que lo publiques.", action: <NewPostButton /> }}
            />

            <Dialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>¿Eliminar «{toDelete?.title}»?</DialogTitle>
                        <DialogDescription>Se borra para siempre y su enlace dejará de funcionar. Para solo ocultarlo, despublícalo.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setToDelete(null)}>
                            Cancelar
                        </Button>
                        <Button variant="destructive" disabled={remove.isPending} onClick={() => toDelete && remove.mutate({ data: toDelete.id })}>
                            Eliminar artículo
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
