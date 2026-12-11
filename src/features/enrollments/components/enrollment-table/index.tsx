import { getRouteApi } from "@tanstack/react-router";

import type { Enrollment } from "#/features/enrollments/entities/enrollment.entity";
import { DataTable } from "#/shared/components/data-table/data-table";
import type { PaginationMeta } from "#/shared/types/pagination";
import { CreateEnrollmentDialog } from "../create-enrollment-dialog";
import { EnrollmentFilters } from "../enrollment-filters";
import { columns } from "./columns";

const routeApi = getRouteApi("/admin/enrollments/");

interface Props {
    enrollments: Enrollment[];
    meta: PaginationMeta;
}

export const EnrollmentsTable = ({ enrollments, meta }: Props) => {
    const { courseId, studentId, search } = routeApi.useSearch();
    const navigate = routeApi.useNavigate();

    // Con un filtro activo todas las filas comparten curso/estudiante: sirven de etiqueta.
    const course = courseId ? enrollments.find((enrollment) => enrollment.course.id === courseId)?.course : undefined;
    const student = studentId ? enrollments.find((enrollment) => enrollment.student.id === studentId)?.student : undefined;
    const isFiltered = Boolean(courseId || studentId || search);

    const clearFilters = () =>
        navigate({
            replace: true,
            search: (prev) => ({ ...prev, page: 1, search: "", courseId: undefined, studentId: undefined }),
        });

    const title = course
        ? `Inscritos en ${course.title}`
        : student
          ? `Cursos de ${student.name} ${student.lastName ?? ""}`.trim()
          : "Todas las inscripciones";

    return (
        <DataTable
            title={title}
            data={enrollments}
            columns={columns}
            meta={meta}
            searchPlaceholder="Buscar por estudiante o curso"
            showStatusFilter={false}
            filters={<EnrollmentFilters courseLabel={course?.title} studentLabel={student ? `${student.name} ${student.lastName ?? ""}`.trim() : undefined} />}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
            actions={<CreateEnrollmentDialog />}
            empty={{
                title: "Aún no hay inscripciones",
                description: "Cuando inscribas a un estudiante en un curso aparecerá aquí.",
            }}
        />
    );
};
