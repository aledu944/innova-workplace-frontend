export interface DashboardResponse {
    totals: {
        students: number;
        newStudents: number;
        activeCourses: number;
        activeInstructors: number;
        enrollments: number;
        certificates: number;
    };
    revenue: { currency: string; total: number }[];
    enrollmentsByMonth: { month: string; total: number }[];
    recentEnrollments: {
        id: string;
        enrolledAt: string;
        finalPrice: string;
        currency: string;
        paymentMethod: string;
        student: { id: string; name: string; lastName: string; email: string };
        course: { id: string; title: string; slug: string };
    }[];
    topCourses: { id: string; title: string; slug: string; enrollments: number }[];
}
