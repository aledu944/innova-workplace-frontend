import { describe, expect, it } from 'vitest';

import { listFiltersSchema, toListFilters } from './list-filters.schema';

describe('listFiltersSchema', () => {
    it('acepta filtros vacíos', () => {
        expect(listFiltersSchema.parse({})).toEqual({});
    });

    it('coacciona page y limit numéricos', () => {
        expect(listFiltersSchema.parse({ page: '2', limit: '20' })).toEqual({ page: 2, limit: 20 });
    });

    it.each([
        [{ limit: 1_000_000 }],
        [{ page: 1.5 }],
        [{ page: 0 }],
        [{ isActive: 'maybe' }],
        [{ search: 'a'.repeat(101) }],
        [{ search: { not: 'x' } }],
    ])('rechaza entradas inválidas %j', (input) => {
        expect(listFiltersSchema.safeParse(input).success).toBe(false);
    });

    it('conserva payloads SQL como texto inerte', () => {
        const payload = "'; DROP TABLE students;--";
        expect(listFiltersSchema.parse({ search: payload }).search).toBe(payload);
    });
});

describe('toListFilters', () => {
    it('normaliza el search vacío a undefined para no variar la query key', () => {
        expect(toListFilters({ page: 1, limit: 10, search: '' })).toEqual({
            page: 1,
            limit: 10,
            search: undefined,
            isActive: undefined,
        });
    });
});
