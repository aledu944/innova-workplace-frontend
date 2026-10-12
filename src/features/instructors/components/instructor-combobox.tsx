import { AsyncCombobox } from "#/shared/components/async-combobox";
import { useInstructorCombobox } from "../hooks/use-instructor-combobox";

interface Props {
    id?: string;
    value?: string;
    onValueChange: (instructorId: string) => void;
    selectedLabel?: string;
    invalid?: boolean;
}

export const InstructorCombobox = ({ id, value, onValueChange, selectedLabel, invalid }: Props) => {
    const { instructors, isLoading, setSearch, setEnabled } = useInstructorCombobox(Boolean(value));

    return (
        <AsyncCombobox
            id={id}
            items={instructors}
            value={value ?? ""}
            onValueChange={onValueChange}
            getValue={(instructor) => instructor.id}
            getLabel={(instructor) => `${instructor.name} ${instructor.lastName}`}
            renderItem={(instructor) => (
                <span className="flex flex-col pr-6">
                    <span>
                        {instructor.name} {instructor.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground">{instructor.email}</span>
                </span>
            )}
            onSearchChange={setSearch}
            onOpenChange={setEnabled}
            isLoading={isLoading}
            invalid={invalid}
            selectedLabel={selectedLabel}
            placeholder="Buscar instructor..."
            emptyText="No encontrado."
        />
    );
};
