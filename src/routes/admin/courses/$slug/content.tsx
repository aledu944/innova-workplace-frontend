import { ArrowLeftIcon } from "lucide-react";
import { Link, createFileRoute } from "@tanstack/react-router";

import { CourseClassroom } from "#/features/course-content/components/course-classroom";
import { getCourseContent } from "#/features/course-content/server/get-course-content";
import { getCourse } from "#/features/courses/server/get-course";
import { Button } from "#/shared/components/ui/button";

export const Route = createFileRoute("/admin/courses/$slug/content")({
    loader: async ({ params }) => {
        const { course } = await getCourse({ data: { slug: params.slug } });
        const { content } = await getCourseContent({ data: { courseId: course.id } });

        return { course, content };
    },
    component: RouteComponent,
});

const coursesSearch = { page: 1, limit: 10, search: "" };

function RouteComponent() {
    const { course, content } = Route.useLoaderData();

    return (
        <>
            <header className="py-6">
                <div className="container flex flex-col gap-4">
                    <Button asChild variant="ghost" size="sm" className="w-fit">
                        <Link to="/admin/courses" search={coursesSearch}>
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
