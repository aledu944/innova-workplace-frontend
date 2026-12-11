export const RECIPIENT_AUDIENCES = ["ALL", "COURSES", "NO_ENROLLMENTS", "INACTIVE"] as const;

export type RecipientAudience = (typeof RECIPIENT_AUDIENCES)[number];

export const CERTIFICATE_FILTERS = ["ANY", "WITH", "WITHOUT"] as const;

export type CertificateFilter = (typeof CERTIFICATE_FILTERS)[number];

export const AUDIENCE_OPTIONS: Record<RecipientAudience, { label: string; description: string }> = {
    ALL: {
        label: "Todos los estudiantes",
        description: "Cada estudiante registrado en el panel.",
    },
    COURSES: {
        label: "Inscritos en cursos",
        description: "Quienes están inscritos en uno o varios cursos.",
    },
    INACTIVE: {
        label: "Inactivos",
        description: "Se inscribieron alguna vez, pero no desde una fecha.",
    },
    NO_ENROLLMENTS: {
        label: "Sin inscripciones",
        description: "Registrados que nunca se inscribieron a un curso.",
    },
};

export const CERTIFICATE_OPTIONS: Record<CertificateFilter, string> = {
    ANY: "Con o sin certificado",
    WITH: "Con certificado",
    WITHOUT: "Sin certificado",
};

/** Envío por lotes: la API batch de Resend acepta hasta 100 correos por llamada. */
export const MASS_EMAIL_BATCH_SIZE = 100;
