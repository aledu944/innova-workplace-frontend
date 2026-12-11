/** Variables de personalización disponibles en asunto, contenido y botón: `{{nombre}}`. */
export const EMAIL_VARIABLES = {
    nombre: "Nombre del estudiante",
    apellido: "Apellido del estudiante",
    nombre_completo: "Nombre y apellido",
    email: "Correo del estudiante",
    curso: "Título del curso",
    fecha_inicio: "Fecha de inicio del curso",
    enlace_aula: "Aula del curso (clases y material)",
    enlace_mis_cursos: "Todos los cursos del estudiante en el aula",
    enlace_curso: "Página pública del curso",
    enlace_cursos: "Catálogo de cursos",
    enlace_certificado: "Certificado del estudiante en ese curso",
    promocion: "Nombre de la promoción",
    descuento: "Descuento de la promoción",
    precio_normal: "Precio normal del curso",
    precio_promo: "Precio con descuento",
    fin_promo: "Fecha en que termina la promoción",
    evento: "Título de la clase o webinar",
    fecha_evento: "Fecha y hora de la clase",
    enlace_evento: "Enlace para unirse a la clase",
    descripcion_evento: "Descripción de la clase",
    fecha_cierre: "Fecha de cierre de inscripciones",
    enlace_encuesta: "Enlace a la encuesta",
} as const;

export type EmailVariable = keyof typeof EMAIL_VARIABLES;

/** Grupos para la paleta de variables del editor. */
export const EMAIL_VARIABLE_GROUPS: { label: string; variables: EmailVariable[] }[] = [
    { label: "Estudiante", variables: ["nombre", "apellido", "nombre_completo", "email"] },
    {
        label: "Curso",
        variables: ["curso", "fecha_inicio", "enlace_aula", "enlace_mis_cursos", "enlace_curso", "enlace_cursos", "enlace_certificado"],
    },
    { label: "Promoción", variables: ["promocion", "descuento", "precio_normal", "precio_promo", "fin_promo"] },
    { label: "Clase", variables: ["evento", "fecha_evento", "enlace_evento", "descripcion_evento"] },
    { label: "Otros", variables: ["fecha_cierre", "enlace_encuesta"] },
];

/** Las fechas de los correos se muestran en hora de Bolivia (los cursos son en vivo desde ahí). */
export const EMAIL_TIME_ZONE = "America/La_Paz";

/** URL por defecto del portal del estudiante (Innova-Code-Web) si no se define `STUDENT_PORTAL_URL`. */
export const DEFAULT_STUDENT_PORTAL_URL = "https://www.innova-code.dev";
