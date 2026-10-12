import { z } from 'zod';

export const listFiltersSchema = z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    search: z.string().trim().max(100).optional(),
    isActive: z.enum(['true', 'false']).optional(),
});

export type ListFilters = z.input<typeof listFiltersSchema>;

export const toListFilters = (search: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: 'true' | 'false';
}): ListFilters => ({
    page: search.page,
    limit: search.limit,
    search: search.search || undefined,
    isActive: search.isActive,
});
