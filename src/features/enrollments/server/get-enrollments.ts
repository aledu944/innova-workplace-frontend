import { createServerFn } from '@tanstack/react-start';

import { EnrollmentMapper } from '../mappers/enrollment.mapper';
import apiClient from '#/shared/lib/api-client';
import type { GetEnrollmentsResponse } from '../types/get-enrollments-response.interface';
import { enrollmentFiltersSchema } from '../schema';



export const getEnrollments = createServerFn({ method: 'GET' })
    .validator(enrollmentFiltersSchema)
    .handler(
        async ({ data: filters }) => {
            const { data } = await apiClient.get<GetEnrollmentsResponse>('/enrollments', {
                params: filters,
            });

            const enrollments = data.enrollments.map(EnrollmentMapper.fromResponseToEntity);

            return {
                enrollments,
                meta: data.meta,
            };
        }
    );
