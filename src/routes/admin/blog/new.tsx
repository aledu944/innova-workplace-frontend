import { createFileRoute } from "@tanstack/react-router";

import { BlogEditor } from "#/features/blog/components/blog-editor";
import { PageHeader } from "#/shared/components/page-header";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";

export const Route = createFileRoute("/admin/blog/new")({ component: RouteComponent });

function RouteComponent() {
    return (
        <>
            <PageHeader
                title="Nuevo artículo"
                breadcrumbs={[{ label: "Blog", link: { to: "/admin/blog", search: DEFAULT_LIST_SEARCH } }, { label: "Nuevo" }]}
            />
            <section>
                <div className="container">
                    <BlogEditor />
                </div>
            </section>
        </>
    );
}
