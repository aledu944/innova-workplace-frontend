import { AsyncCombobox } from "#/shared/components/async-combobox";
import { useCourseCombobox } from "../hooks/use-course-combobox";

interface Props {
    id?: string;
    value: string;
    onValueChange: (courseId: string) => void;
    invalid?: boolean;
}

export const CourseCombobox = ({ id, value, onValueChange, invalid }: Props) => {
    const { courses, isLoading, setSearch, setEnabled } = useCourseCombobox();

    return (
        <AsyncCombobox
            id={id}
            items={courses}
            value={value}
            onValueChange={onValueChange}
            getValue={(course) => course.id}
            getLabel={(course) => course.title}
            onSearchChange={setSearch}
            onOpenChange={setEnabled}
            isLoading={isLoading}
            invalid={invalid}
            placeholder="Busca un curso por nombre"
            emptyText="No se encontraron cursos."
        />
    );
};
