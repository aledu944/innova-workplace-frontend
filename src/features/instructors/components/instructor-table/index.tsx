import { columns } from "./columns";
import { CreateInstructorDialog } from "../instructor-dialogs";

import type { Instructor } from "../../entities/instructor.entity";
import { DataTable } from "#/shared/components/data-table/data-table";
import type { PaginationMeta } from "#/shared/types/pagination";

interface Props {
    instructors: Instructor[];
    meta: PaginationMeta;
}

export const InstructorTable = ({ instructors, meta }: Props) => (
    <DataTable
        columns={columns}
        data={instructors}
        meta={meta}
        title="Equipo docente"
        searchPlaceholder="Buscar por nombre o correo"
        actions={<CreateInstructorDialog />}
    />
);
