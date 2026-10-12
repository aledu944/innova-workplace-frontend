import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";

import type { DashboardResponse } from "../types/dashboard-response.interface";

export const getDashboard = createServerFn({ method: "GET" }).handler(async () => {
    const { data } = await apiClient.get<DashboardResponse>("/dashboard");

    return {
        ...data,
        recentEnrollments: data.recentEnrollments.map((enrollment) => ({
            ...enrollment,
            enrolledAt: new Date(enrollment.enrolledAt),
            finalPrice: Number(enrollment.finalPrice),
        })),
    };
});
