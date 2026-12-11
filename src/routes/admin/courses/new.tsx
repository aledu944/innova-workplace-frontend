import { PageHeader } from "#/shared/components/page-header";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { createFileRoute } from "@tanstack/react-router";

import { CourseForm } from "#/features/courses/components/course-form";
import { useCourse } from "#/features/courses/hooks/use-course";

export const Route = createFileRoute("/admin/courses/new")({
    component: RouteComponent,
});

function RouteComponent() {
    const {
        createForm,
        handleCreate,
        isCreating,
        isUploadingImage,
        uploadCourseImage,
    } = useCourse(undefined, { redirectOnSuccess: true });

    return (
        <>
            <PageHeader
                title="Nuevo curso"
                description="Completa la información del curso, sus precios y su contenido. Podrás editarlo después."
                breadcrumbs={[{ label: "Cursos", link: { to: "/admin/courses", search: DEFAULT_LIST_SEARCH } }, { label: "Nuevo curso" }]}
            />

            <section>
                <div className="container">
                    <CourseForm
                        form={createForm}
                        onSubmit={handleCreate}
                        onUploadImage={uploadCourseImage}
                        isSubmitting={isCreating}
                        isUploadingImage={isUploadingImage}
                        submitLabel="Crear curso"
                    />
                </div>
            </section>
        </>
    );
}
