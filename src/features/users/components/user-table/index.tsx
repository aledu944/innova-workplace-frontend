import { columns } from "./columns";
import { CreateUserDialog } from "../user-dialogs";

import type { User } from "../../entities/user.entity";
import { DataTable } from "#/shared/components/data-table/data-table";
import type { PaginationMeta } from "#/shared/types/pagination";

interface Props {
    users: User[];
    meta: PaginationMeta;
}

export const UserTable = ({ users, meta }: Props) => (
    <DataTable
        columns={columns}
        data={users}
        meta={meta}
        title="Personas con acceso al panel"
        searchPlaceholder="Buscar por nombre o correo"
        showStatusFilter={false}
        actions={<CreateUserDialog />}
    />
);
