import { PageHeader } from "#/shared/components/page-header";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CourseClassroom } from "#/features/course-content/components/course-classroom";
import { courseContentQueries } from "#/features/course-content/queries/course-content.queries";
import { coursesQueries } from "#/features/courses/queries/courses.queries";

export const Route = createFileRoute("/admin/courses/$slug/content")({
    loader: async ({ context, params }) => {
        const { course } = await context.queryClient.ensureQueryData(coursesQueries.detail(params.slug));
        await context.queryClient.ensureQueryData(courseContentQueries.detail(course.id));
    },
    component: RouteComponent,
});

function RouteComponent() {
    const { slug } = Route.useParams();
    const { data: { course } } = useSuspenseQuery(coursesQueries.detail(slug));
    const { data: { content } } = useSuspenseQuery(courseContentQueries.detail(course.id));

    return (
        <>
            <PageHeader
                title="Clases"
                description={`Secciones, clases y recursos de ${course.title}.`}
                breadcrumbs={[{ label: "Cursos", link: { to: "/admin/courses", search: DEFAULT_LIST_SEARCH } }, { label: course.title, link: { to: "/admin/courses/$slug", params: { slug: course.slug }, search: DEFAULT_LIST_SEARCH } }, { label: "Clases" }]}
            />

            <section>
                <div className="container">
                    <CourseClassroom content={content} />
                </div>
            </section>
        </>
    );
}
