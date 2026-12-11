import { AsyncCombobox } from "#/shared/components/async-combobox";
import { useStudentCombobox } from "../hooks/use-student-combobox";

interface Props {
    id?: string;
    value: string;
    onValueChange: (studentId: string) => void;
    invalid?: boolean;
    /** Etiqueta del valor seleccionado cuando aún no se cargó la lista (p. ej. al venir de la URL). */
    selectedLabel?: string;
    placeholder?: string;
}

export const StudentCombobox = ({ id, value, onValueChange, invalid, selectedLabel, placeholder }: Props) => {
    const { students, isLoading, setSearch, setEnabled } = useStudentCombobox();

    return (
        <AsyncCombobox
            id={id}
            items={students}
            value={value}
            onValueChange={onValueChange}
            getValue={(student) => student.id}
            getLabel={(student) => `${student.name} ${student.lastName}`}
            renderItem={(student) => (
                <span className="flex min-w-0 flex-col">
                    <span className="truncate">
                        {student.name} {student.lastName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{student.email}</span>
                </span>
            )}
            onSearchChange={setSearch}
            onOpenChange={setEnabled}
            isLoading={isLoading}
            invalid={invalid}
            selectedLabel={selectedLabel}
            placeholder={placeholder ?? "Busca un estudiante por nombre"}
            emptyText="No se encontraron estudiantes."
        />
    );
};
