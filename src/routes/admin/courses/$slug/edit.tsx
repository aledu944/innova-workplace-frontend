import { PageHeader } from "#/shared/components/page-header";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CourseForm } from "#/features/courses/components/course-form";
import { useCourse } from "#/features/courses/hooks/use-course";
import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { Button } from "#/shared/components/ui/button";

export const Route = createFileRoute("/admin/courses/$slug/edit")({
    loader: ({ context, params }) => context.queryClient.ensureQueryData(coursesQueries.detail(params.slug)),
    component: RouteComponent,
});

function RouteComponent() {
    const { slug } = Route.useParams();
    const { data: { course } } = useSuspenseQuery(coursesQueries.detail(slug));
    const {
        updateForm,
        handleUpdate,
        isUpdating,
        isUploadingImage,
        uploadCourseImage,
    } = useCourse(course, { redirectOnSuccess: true });

    return (
        <>
            <PageHeader
                title="Editar curso"
                description={course.title}
                breadcrumbs={[{ label: "Cursos", link: { to: "/admin/courses", search: DEFAULT_LIST_SEARCH } }, { label: course.title, link: { to: "/admin/courses/$slug", params: { slug: course.slug }, search: DEFAULT_LIST_SEARCH } }, { label: "Editar" }]}
                actions={
                    <Button asChild variant="outline">
                        <Link to="/admin/courses/$slug/content" params={{ slug: course.slug }} search={DEFAULT_LIST_SEARCH} preload="intent">
                            Gestionar clases
                        </Link>
                    </Button>
                }
            />

            <section>
                <div className="container">
                    <CourseForm
                        form={updateForm}
                        onSubmit={handleUpdate}
                        onUploadImage={uploadCourseImage}
                        isSubmitting={isUpdating}
                        isUploadingImage={isUploadingImage}
                        submitLabel="Guardar cambios"
                    />
                </div>
            </section>
        </>
    );
}
