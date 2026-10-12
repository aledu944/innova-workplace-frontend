import { CourseGrid } from "#/features/courses/components/course-grid";
import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { toListFilters } from "#/shared/schemas/list-filters.schema";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/courses/")({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(coursesQueries.list(deps)),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(coursesQueries.list(deps));

    return (
        <>
            <header className="py-6">
                <div className="container">
                    <h1 className="text-3xl font-bold">Cursos</h1>
                    <p className="text-muted-foreground">
                        Gestiona el catálogo, las inscripciones y el contenido principal de tus cursos.
                    </p>
                </div>
            </header>

            <section>
                <div className="container">
                    <CourseGrid courses={data.courses} meta={data.meta} isPending={false} />
                </div>
            </section>
        </>
    );
}
