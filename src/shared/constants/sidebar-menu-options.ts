import { BookIcon, Certificate01Icon, Certificate02Icon, DashboardSquareIcon, DiscountTag01Icon, IdentityCardIcon, Users } from "@hugeicons/core-free-icons";


export const SIDEBAR_MENU_OPTIONS = [
    {
        label: 'Dashboard',
        path: '/admin/dashboard',
        icon: DashboardSquareIcon,
    },
    {
        label: 'Estudiantes',
        path: '/admin/students',
        icon: Certificate02Icon,
    },
    {
        label: 'Profesores',
        path: '/admin/instructors',
        icon: IdentityCardIcon,
    },
    {
        label: 'Cursos',
        path: '/admin/courses',
        icon: BookIcon,
    },
    {
        label: 'Promociones',
        path: '/admin/promotions',
        icon: DiscountTag01Icon,
    },
    {
        label: 'Inscripciones',
        path: '/admin/enrollments',
        icon: Certificate01Icon,
    },
    {
        label: 'Usuarios',
        path: '/admin/users',
        icon: Users,
    }

];