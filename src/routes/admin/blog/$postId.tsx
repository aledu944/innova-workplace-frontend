import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { BlogEditor } from "#/features/blog/components/blog-editor";
import { blogQueries } from "#/features/blog/queries/blog.queries";
import { PageHeader } from "#/shared/components/page-header";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";

export const Route = createFileRoute("/admin/blog/$postId")({
    component: RouteComponent,
    loader: ({ context, params }) => context.queryClient.ensureQueryData({ ...blogQueries.detail(params.postId), revalidateIfStale: true }),
});

function RouteComponent() {
    const { postId } = Route.useParams();
    const { data: post } = useSuspenseQuery(blogQueries.detail(postId));

    return (
        <>
            <PageHeader
                title={post.title}
                breadcrumbs={[{ label: "Blog", link: { to: "/admin/blog", search: DEFAULT_LIST_SEARCH } }, { label: "Editar" }]}
            />
            <section>
                <div className="container">
                    {/* El formulario parte de lo guardado: otro artículo, otro editor. */}
                    <BlogEditor key={post.id} post={post} />
                </div>
            </section>
        </>
    );
}
