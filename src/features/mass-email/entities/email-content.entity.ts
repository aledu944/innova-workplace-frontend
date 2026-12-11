/** Precio de un curso en una moneda, antes y después de la promoción. */
export interface PromotionPrice {
    currency: "BOB" | "USD";
    original: number;
    final: number;
}

/** Bloque destacado que la plantilla dibuja después del contenido. */
export type EmailHighlight =
    | {
          kind: "price";
          badge: string;
          courseTitle: string;
          prices: PromotionPrice[];
          endsAt: string;
      }
    | {
          kind: "event";
          title: string;
          when: string;
      };

/** Correo listo para renderizar: variables ya reemplazadas para un destinatario. */
export interface EmailContent {
    subject: string;
    /** Texto corto que los clientes de correo muestran junto al asunto. */
    preheader: string;
    bodyMarkdown: string;
    cta: { label: string; url: string } | null;
    highlight: EmailHighlight | null;
}
