import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import apiClient from "#/shared/lib/api-client";
import type { PriceChange } from "../entities/price-change.entity";

type PriceChangesResponse = { changes: (Omit<PriceChange, "createdAt"> & { createdAt: string })[] };

export const getPriceChanges = createServerFn({ method: "GET" })
    .validator(z.uuid())
    .handler(async ({ data: enrollmentId }): Promise<PriceChange[]> => {
        const { data } = await apiClient.get<PriceChangesResponse>(`/enrollments/${enrollmentId}/payment-changes`);
        return data.changes.map((change) => ({ ...change, createdAt: new Date(change.createdAt) }));
    });
