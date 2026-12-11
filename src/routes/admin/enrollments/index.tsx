import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { EnrollmentsTable } from "#/features/enrollments/components/enrollment-table";
import { enrollmentsQueries } from "#/features/enrollments/queries/enrollments.queries";
import { enrollmentSearchSchema } from "#/features/enrollments/schema";
import { PageHeader } from "#/shared/components/page-header";
import { toListFilters } from "#/shared/schemas/list-filters.schema";

export const Route = createFileRoute("/admin/enrollments/")({
    validateSearch: enrollmentSearchSchema,
    loaderDeps: ({ search }) => ({
        ...toListFilters(search),
        courseId: search.courseId,
        studentId: search.studentId,
    }),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(enrollmentsQueries.list(deps)),
    component: RouteComponent,
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(enrollmentsQueries.list(deps));

    return (
        <>
            <PageHeader
                title="Inscripciones"
                description="Inscribe estudiantes, filtra por curso o por estudiante y emite sus certificados."
                breadcrumbs={[{ label: "Académico" }, { label: "Inscripciones" }]}
            />
            <section>
                <div className="container">
                    <EnrollmentsTable enrollments={data.enrollments} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
