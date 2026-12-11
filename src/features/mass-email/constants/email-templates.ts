import type { LucideIcon } from "lucide-react";
import {
    Award,
    CalendarClock,
    DoorOpen,
    Hourglass,
    MessageSquareHeart,
    PartyPopper,
    PenLine,
    Percent,
    Radio,
} from "lucide-react";

import type { CertificateFilter, RecipientAudience } from "./audiences";

export const EMAIL_TEMPLATE_KEYS = [
    "welcome",
    "promotion",
    "webinar",
    "course-start",
    "certificate",
    "closing-soon",
    "reactivation",
    "survey",
    "free",
] as const;

export type EmailTemplateKey = (typeof EMAIL_TEMPLATE_KEYS)[number];

/** Campos extra que pide cada plantilla además de asunto y contenido. */
export type EmailTemplateField = "course" | "promotion" | "event" | "deadline" | "survey";

export interface EmailTemplateDefinition {
    key: EmailTemplateKey;
    label: string;
    description: string;
    icon: LucideIcon;
    /** Campos que se muestran; los de `required` además son obligatorios. */
    fields: EmailTemplateField[];
    required: EmailTemplateField[];
    /** Audiencia con la que suele tener sentido (el panel ofrece aplicarla con un clic). */
    suggestedAudience?: { label: string; audience?: RecipientAudience; certificate?: CertificateFilter };
    /** Se envía sola al registrar una inscripción (además de poder enviarse a mano). */
    automatic?: boolean;
    subject: string;
    body: string;
    ctaLabel: string;
    ctaUrl: string;
}

export const EMAIL_TEMPLATES: Record<EmailTemplateKey, EmailTemplateDefinition> = {
    welcome: {
        key: "welcome",
        label: "Bienvenida a la inscripción",
        description: "Confirma la inscripción y lleva al aula, donde está el material.",
        icon: PartyPopper,
        fields: ["course"],
        required: [],
        suggestedAudience: { label: "Inscritos en cursos", audience: "COURSES" },
        automatic: true,
        subject: "¡Bienvenido a {{curso}}, {{nombre}}!",
        body: [
            "# ¡Hola {{nombre}}, ya eres parte de {{curso}}!",
            "",
            "Tu inscripción quedó confirmada. En tu aula vas a encontrar las clases, los apuntes y el material del curso a medida que se publiquen.",
            "",
            "**El curso empieza el {{fecha_inicio}}.**",
            "",
            "Entra con el correo **{{email}}**. Si todavía no tienes cuenta en la web, créala con ese mismo correo y tu curso aparecerá en el aula.",
        ].join("\n"),
        ctaLabel: "Entrar al aula",
        ctaUrl: "{{enlace_aula}}",
    },
    promotion: {
        key: "promotion",
        label: "Promoción de curso",
        description: "Anuncia un descuento vigente con el precio normal y el precio final.",
        icon: Percent,
        fields: ["course", "promotion"],
        required: ["course", "promotion"],
        subject: "{{descuento}} de descuento en {{curso}}",
        body: [
            "# {{nombre}}, {{curso}} está en promoción",
            "",
            "Durante **{{promocion}}** puedes inscribirte con **{{descuento}} de descuento**.",
            "",
            "La promoción termina el **{{fin_promo}}**.",
        ].join("\n"),
        ctaLabel: "Quiero inscribirme",
        ctaUrl: "{{enlace_curso}}",
    },
    webinar: {
        key: "webinar",
        label: "Clase gratuita o webinar",
        description: "Invitación a una clase abierta con fecha, hora y enlace.",
        icon: Radio,
        fields: ["event"],
        required: ["event"],
        subject: "Clase gratuita: {{evento}}",
        body: [
            "# Te invitamos a una clase gratuita",
            "",
            "Hola {{nombre}}, vamos a dar una clase en vivo y abierta: **{{evento}}**.",
            "",
            "{{descripcion_evento}}",
            "",
            "Es gratis. Guarda el enlace y conéctate unos minutos antes.",
        ].join("\n"),
        ctaLabel: "Unirme a la clase",
        ctaUrl: "{{enlace_evento}}",
    },
    "course-start": {
        key: "course-start",
        label: "Recordatorio de inicio",
        description: "Avisa que el curso está por empezar y deja el aula a un clic.",
        icon: CalendarClock,
        fields: ["course"],
        required: [],
        suggestedAudience: { label: "Inscritos en cursos", audience: "COURSES" },
        subject: "{{curso}} empieza el {{fecha_inicio}}",
        body: [
            "# {{nombre}}, ya casi empezamos",
            "",
            "**{{curso}}** arranca el **{{fecha_inicio}}**.",
            "",
            "Revisa el aula antes de la primera clase: ahí están los enlaces, el material y los apuntes.",
        ].join("\n"),
        ctaLabel: "Ir al aula",
        ctaUrl: "{{enlace_aula}}",
    },
    certificate: {
        key: "certificate",
        label: "Certificado disponible",
        description: "Para quienes terminaron: enlace directo a su certificado.",
        icon: Award,
        fields: ["course"],
        required: [],
        suggestedAudience: { label: "Con certificado", certificate: "WITH" },
        subject: "Tu certificado de {{curso}} está listo",
        body: [
            "# ¡Felicidades, {{nombre}}!",
            "",
            "Terminaste **{{curso}}** y tu certificado ya está disponible.",
            "",
            "Puedes descargarlo y compartirlo en LinkedIn con el enlace de verificación.",
        ].join("\n"),
        ctaLabel: "Ver mi certificado",
        ctaUrl: "{{enlace_certificado}}",
    },
    "closing-soon": {
        key: "closing-soon",
        label: "Inscripciones por cerrar",
        description: "Última llamada antes de que cierren las inscripciones de un curso.",
        icon: Hourglass,
        fields: ["course", "deadline"],
        required: ["course", "deadline"],
        subject: "Últimos días para entrar a {{curso}}",
        body: [
            "# Las inscripciones cierran el {{fecha_cierre}}",
            "",
            "Hola {{nombre}}, quedan pocos días para inscribirte a **{{curso}}**, que empieza el {{fecha_inicio}}.",
            "",
            "Después de esa fecha no vamos a abrir otro grupo por un tiempo.",
        ].join("\n"),
        ctaLabel: "Inscribirme",
        ctaUrl: "{{enlace_curso}}",
    },
    reactivation: {
        key: "reactivation",
        label: "Reactivación",
        description: "Para estudiantes que hace tiempo no se inscriben a nada.",
        icon: DoorOpen,
        fields: [],
        required: [],
        suggestedAudience: { label: "Inactivos", audience: "INACTIVE" },
        subject: "{{nombre}}, tenemos cursos nuevos para ti",
        body: [
            "# Hace tiempo no te vemos, {{nombre}}",
            "",
            "Desde tu último curso abrimos programas nuevos en vivo, con proyectos reales y certificado.",
            "",
            "Mira lo que viene y elige tu próximo paso.",
        ].join("\n"),
        ctaLabel: "Ver cursos",
        ctaUrl: "{{enlace_cursos}}",
    },
    survey: {
        key: "survey",
        label: "Encuesta de satisfacción",
        description: "Pide opinión sobre un curso con un enlace a la encuesta.",
        icon: MessageSquareHeart,
        fields: ["course", "survey"],
        required: ["survey"],
        suggestedAudience: { label: "Inscritos en cursos", audience: "COURSES" },
        subject: "¿Cómo te fue en {{curso}}?",
        body: [
            "# {{nombre}}, queremos saber tu opinión",
            "",
            "Responder la encuesta de **{{curso}}** toma menos de 3 minutos y nos ayuda a mejorar las próximas ediciones.",
        ].join("\n"),
        ctaLabel: "Responder encuesta",
        ctaUrl: "{{enlace_encuesta}}",
    },
    free: {
        key: "free",
        label: "Correo libre",
        description: "Empieza en blanco: escribe asunto, contenido y botón a tu gusto.",
        icon: PenLine,
        fields: ["course"],
        required: [],
        subject: "",
        body: "# Hola {{nombre}}\n\n",
        ctaLabel: "",
        ctaUrl: "",
    },
};

export const EMAIL_TEMPLATE_LIST = EMAIL_TEMPLATE_KEYS.map((key) => EMAIL_TEMPLATES[key]);
