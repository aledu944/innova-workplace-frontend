import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PostList } from "#/features/blog/components/post-list";
import { blogQueries } from "#/features/blog/queries/blog.queries";
import { PageHeader } from "#/shared/components/page-header";

export const Route = createFileRoute("/admin/blog/")({
    component: RouteComponent,
    loaderDeps: ({ search }) => ({ page: search.page, limit: search.limit, search: search.search || undefined }),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(blogQueries.list(deps)),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const navigate = Route.useNavigate();
    const { data } = useSuspenseQuery(blogQueries.list(deps));

    return (
        <>
            <PageHeader title="Blog" description="Artículos que se publican en innova-code.dev/blog." breadcrumbs={[{ label: "Contenido" }, { label: "Blog" }]} />
            <section>
                <div className="container">
                    <PostList
                        posts={data.posts}
                        meta={data.meta}
                        isFiltered={Boolean(deps.search)}
                        onClearFilters={() => navigate({ search: (current) => ({ ...current, search: "", page: 1 }) })}
                    />
                </div>
            </section>
        </>
    );
}
