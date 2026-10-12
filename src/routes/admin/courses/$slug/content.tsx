import { ArrowLeftIcon } from "lucide-react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CourseClassroom } from "#/features/course-content/components/course-classroom";
import { courseContentQueries } from "#/features/course-content/queries/course-content.queries";
import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { Button } from "#/shared/components/ui/button";

export const Route = createFileRoute("/admin/courses/$slug/content")({
    loader: async ({ context, params }) => {
        const { course } = await context.queryClient.ensureQueryData(coursesQueries.detail(params.slug));
        await context.queryClient.ensureQueryData(courseContentQueries.detail(course.id));
    },
    component: RouteComponent,
});

const coursesSearch = { page: 1, limit: 10, search: "" };

function RouteComponent() {
    const { slug } = Route.useParams();
    const { data: { course } } = useSuspenseQuery(coursesQueries.detail(slug));
    const { data: { content } } = useSuspenseQuery(courseContentQueries.detail(course.id));

    return (
        <>
            <header className="py-6">
                <div className="container flex flex-col gap-4">
                    <Button asChild variant="ghost" size="sm" className="w-fit">
                        <Link to="/admin/courses" search={coursesSearch} preload="intent">
                            <ArrowLeftIcon className="size-4" />
                            Cursos
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold">Clases</h1>
                        <p className="text-muted-foreground">
                            Gestiona las secciones, clases y recursos de {course.title}.
                        </p>
                    </div>
                </div>
            </header>

            <section>
                <div className="container">
                    <CourseClassroom content={content} />
                </div>
            </section>
        </>
    );
}
