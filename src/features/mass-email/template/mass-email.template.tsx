import { Body, Button, Container, Font, Head, Hr, Html, Img, Markdown, Preview, Section, Text } from "react-email";

import { formatCurrency } from "#/shared/helpers/format-currency";

import type { EmailContent, EmailHighlight } from "../entities/email-content.entity";

interface Props {
    content: EmailContent;
}

/** Archivo estático de Innova-Code-Web (la URL de `_next/image` responde 400 fuera del sitio). */
const LOGO_URL = "https://www.innova-code.dev/logo.png";

const colors = {
    page: "#0b1018",
    card: "#111822",
    border: "#1f2a3a",
    text: "#e6e9ef",
    muted: "#8898aa",
    accent: "#754bf3",
    accentSoft: "#2a2150",
};

const PriceHighlight = ({ highlight }: { highlight: Extract<EmailHighlight, { kind: "price" }> }) => (
    <Section style={highlightBox}>
        <Text style={badge}>{highlight.badge}</Text>
        <Text style={highlightTitle}>{highlight.courseTitle}</Text>
        {highlight.prices.map((price) => (
            <Text key={price.currency} style={priceRow}>
                {price.final < price.original && (
                    <span style={priceOriginal}>{formatCurrency(price.original, price.currency)}</span>
                )}
                <span style={priceFinal}>{formatCurrency(price.final, price.currency)}</span>
            </Text>
        ))}
        {highlight.endsAt && <Text style={highlightNote}>Válido hasta el {highlight.endsAt}</Text>}
    </Section>
);

const EventHighlight = ({ highlight }: { highlight: Extract<EmailHighlight, { kind: "event" }> }) => (
    <Section style={highlightBox}>
        <Text style={badge}>En vivo · gratis</Text>
        <Text style={highlightTitle}>{highlight.title}</Text>
        <Text style={highlightNote}>{highlight.when}</Text>
    </Section>
);

/** Plantilla única de los correos masivos: el contenido (markdown) cambia, el marco no. */
export const MassEmailTemplate = ({ content }: Props) => (
    <Html lang="es">
        <Head>
            <Font
                fontFamily="Figtree"
                fallbackFontFamily="Verdana"
                webFont={{
                    url: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap",
                    format: "woff2",
                }}
                fontWeight={400}
                fontStyle="normal"
            />
        </Head>
        {content.preheader && <Preview>{content.preheader}</Preview>}
        <Body style={main}>
            <Container style={container}>
                <Img src={LOGO_URL} width={44} height={44} alt="Innova Code" style={{ borderRadius: "12px" }} />

                <Section style={card}>
                    <Markdown markdownCustomStyles={markdownStyles} markdownContainerStyles={markdownContainer}>
                        {content.bodyMarkdown}
                    </Markdown>

                    {content.highlight?.kind === "price" && <PriceHighlight highlight={content.highlight} />}
                    {content.highlight?.kind === "event" && <EventHighlight highlight={content.highlight} />}

                    {content.cta && (
                        <Section style={{ marginTop: "28px" }}>
                            <Button href={content.cta.url} style={button}>
                                {content.cta.label}
                            </Button>
                        </Section>
                    )}
                </Section>

                <Text style={signature}>
                    Éxitos,
                    <br />
                    Equipo de Innova Code
                </Text>
                <Hr style={hr} />
                <Text style={footer}>
                    Recibes este correo porque eres estudiante de Innova Code.
                    <br />© Innova Code {new Date().getFullYear()} · Todos los derechos reservados.
                </Text>
            </Container>
        </Body>
    </Html>
);

export default MassEmailTemplate;

const main = {
    backgroundColor: colors.page,
    fontFamily: "Figtree, Verdana, sans-serif",
    margin: 0,
    padding: "32px 0",
};

const container = {
    maxWidth: "560px",
    margin: "0 auto",
    padding: "0 20px",
};

const card = {
    marginTop: "24px",
    padding: "28px",
    backgroundColor: colors.card,
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
};

const markdownContainer = {
    color: colors.text,
    fontSize: "16px",
    lineHeight: "26px",
};

const markdownStyles = {
    h1: { color: "#ffffff", fontSize: "26px", lineHeight: "32px", fontWeight: 800, margin: "0 0 16px" },
    h2: { color: "#ffffff", fontSize: "20px", lineHeight: "28px", fontWeight: 700, margin: "24px 0 8px" },
    h3: { color: "#ffffff", fontSize: "17px", fontWeight: 700, margin: "20px 0 8px" },
    p: { color: colors.text, margin: "0 0 14px" },
    link: { color: "#a78bfa", textDecoration: "underline" },
    li: { color: colors.text },
    bold: { color: "#ffffff", fontWeight: 700 },
    blockQuote: { borderLeft: `3px solid ${colors.accent}`, paddingLeft: "12px", color: colors.muted, margin: "0 0 14px" },
    hr: { borderColor: colors.border },
    codeInline: { backgroundColor: colors.page, color: "#c4b5fd", padding: "2px 6px", borderRadius: "4px" },
};

const highlightBox = {
    marginTop: "20px",
    padding: "20px",
    backgroundColor: colors.accentSoft,
    borderRadius: "12px",
    border: `1px solid ${colors.accent}`,
};

const badge = {
    display: "inline-block",
    margin: "0 0 8px",
    padding: "2px 10px",
    borderRadius: "999px",
    backgroundColor: colors.accent,
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
};

const highlightTitle = { margin: "0 0 10px", color: "#ffffff", fontSize: "18px", fontWeight: 700 };

const priceRow = { margin: "0 0 4px", fontSize: "16px" };

const priceOriginal = { color: colors.muted, textDecoration: "line-through", marginRight: "10px" };

const priceFinal = { color: "#ffffff", fontSize: "24px", fontWeight: 800 };

const highlightNote = { margin: "8px 0 0", color: "#c9c2f5", fontSize: "14px" };

const button = {
    display: "inline-block",
    padding: "12px 22px",
    backgroundColor: colors.accent,
    borderRadius: "10px",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "15px",
    textDecoration: "none",
};

const signature = { color: colors.text, fontSize: "15px", lineHeight: "24px", marginTop: "24px" };

const hr = { borderColor: colors.border, margin: "28px 0 16px" };

const footer = { color: colors.muted, fontSize: "12px", lineHeight: "18px" };
