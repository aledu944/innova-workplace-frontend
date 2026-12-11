import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";

import { CourseGrid } from "#/features/courses/components/course-grid";
import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { enrollmentsQueries } from "#/features/enrollments/queries/enrollments.queries";
import { PageHeader } from "#/shared/components/page-header";
import { Button } from "#/shared/components/ui/button";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { toListFilters } from "#/shared/schemas/list-filters.schema";

export const Route = createFileRoute("/admin/courses/")({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) =>
        Promise.all([
            context.queryClient.ensureQueryData(coursesQueries.list(deps)),
            context.queryClient.ensureQueryData(enrollmentsQueries.countsByCourse()),
        ]),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(coursesQueries.list(deps));
    const { data: enrollmentCounts } = useSuspenseQuery(enrollmentsQueries.countsByCourse());

    return (
        <>
            <PageHeader
                title="Cursos"
                description="Gestiona el catálogo, el contenido de las clases y los inscritos de cada curso."
                breadcrumbs={[{ label: "Académico" }, { label: "Cursos" }]}
                actions={
                    <Button asChild>
                        <Link to="/admin/courses/new" search={DEFAULT_LIST_SEARCH}>
                            <PlusIcon className="size-4" />
                            Nuevo curso
                        </Link>
                    </Button>
                }
            />
            <section>
                <div className="container">
                    <CourseGrid
                        courses={data.courses}
                        meta={data.meta}
                        enrollmentCounts={enrollmentCounts}
                        isFiltered={Boolean(deps.search || deps.isActive)}
                    />
                </div>
            </section>
        </>
    );
}
