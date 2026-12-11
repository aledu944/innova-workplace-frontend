import { getRouteApi } from "@tanstack/react-router";

import { CourseCombobox } from "#/features/courses/components/course-combobox";
import { StudentCombobox } from "#/features/students/components/student-combobox";

const routeApi = getRouteApi("/admin/enrollments/");

interface Props {
    /** Nombres para mostrar el filtro activo antes de abrir el combobox (vienen de las filas cargadas). */
    courseLabel?: string;
    studentLabel?: string;
}

/** Filtros de Inscripciones por curso y por estudiante; viven en la URL para poder enlazarlos. */
export const EnrollmentFilters = ({ courseLabel, studentLabel }: Props) => {
    const { courseId, studentId } = routeApi.useSearch();
    const navigate = routeApi.useNavigate();

    const setFilter = (key: "courseId" | "studentId", value: string) => {
        navigate({
            replace: true,
            search: (prev) => ({ ...prev, page: 1, [key]: value || undefined }),
        });
    };

    return (
        <>
            <div className="w-full sm:w-64">
                <CourseCombobox
                    id="filter-course"
                    value={courseId ?? ""}
                    onValueChange={(value) => setFilter("courseId", value)}
                    selectedLabel={courseLabel ?? (courseId ? "Curso seleccionado" : undefined)}
                    placeholder="Filtrar por curso"
                />
            </div>
            <div className="w-full sm:w-64">
                <StudentCombobox
                    id="filter-student"
                    value={studentId ?? ""}
                    onValueChange={(value) => setFilter("studentId", value)}
                    selectedLabel={studentLabel ?? (studentId ? "Estudiante seleccionado" : undefined)}
                    placeholder="Filtrar por estudiante"
                />
            </div>
        </>
    );
};
