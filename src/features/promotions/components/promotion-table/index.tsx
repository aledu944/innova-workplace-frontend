import { columns } from "./columns";
import { CreatePromotionDialog } from "../promotion-dialogs";

import type { Promotion } from "../../entities/promotion.entity";
import { DataTable } from "#/shared/components/data-table/data-table";
import type { PaginationMeta } from "#/shared/types/pagination";

interface Props {
    promotions: Promotion[];
    meta: PaginationMeta;
}

export const PromotionTable = ({ promotions, meta }: Props) => (
    <DataTable
        columns={columns}
        data={promotions}
        meta={meta}
        title="Campañas de descuento"
        searchPlaceholder="Buscar por nombre"
        actions={<CreatePromotionDialog />}
    />
);
