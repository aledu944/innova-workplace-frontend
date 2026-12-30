import { queryOptions } from "@tanstack/react-query";

import type { EnrollmentFilters, PriceQuoteInput } from "../schema";
import { getCertificateSigners } from "../server/get-certificate-signers";
import { getPriceChanges } from "../server/get-price-changes";
import { getPriceQuote } from "../server/get-price-quote";
import { getEnrollmentCounts } from "../server/get-enrollment-counts";
import { getEnrollments } from "../server/get-enrollments";

export const enrollmentsQueries = {
    all: ["enrollments"] as const,
    lists: () => [...enrollmentsQueries.all, "list"] as const,
    list: (filters: EnrollmentFilters) =>
        queryOptions({
            queryKey: [...enrollmentsQueries.lists(), filters] as const,
            queryFn: () => getEnrollments({ data: filters }),
        }),
    quote: (params: PriceQuoteInput) =>
        queryOptions({
            queryKey: [...enrollmentsQueries.all, "quote", params] as const,
            queryFn: () => getPriceQuote({ data: params }),
            staleTime: 0,
        }),
    priceChanges: (enrollmentId: string) =>
        queryOptions({
            queryKey: [...enrollmentsQueries.all, "price-changes", enrollmentId] as const,
            queryFn: () => getPriceChanges({ data: enrollmentId }),
        }),
    certificateSigners: (enrollmentId: string) =>
        queryOptions({
            queryKey: [...enrollmentsQueries.all, "certificate-signers", enrollmentId] as const,
            queryFn: () => getCertificateSigners({ data: enrollmentId }),
            // La firma se carga en Profesores: al volver debe verse al instante.
            staleTime: 0,
        }),
    /** Cuelga de `all`: crear una inscripción invalida también los conteos. */
    countsByCourse: () =>
        queryOptions({
            queryKey: [...enrollmentsQueries.all, "counts-by-course"] as const,
            queryFn: () => getEnrollmentCounts(),
        }),
};
