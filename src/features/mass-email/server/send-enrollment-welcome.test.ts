import { afterEach, describe, expect, it, vi } from "vitest";

import type { OutgoingEmail } from "./mailer.server";

const sendEmail = vi.fn<(email: OutgoingEmail) => Promise<void>>();

vi.mock("./mailer.server", () => ({ sendEmail: (email: OutgoingEmail) => sendEmail(email) }));

const { sendEnrollmentWelcome } = await import("./send-enrollment-welcome.server");

const enrollment = {
    id: "e1",
    student: { id: "s1", name: "Ana", lastName: "Pérez", email: "ana@example.com" },
    course: { id: "c1", title: "Full Stack", slug: "full-stack", startDate: "2027-01-15T23:00:00.000Z" },
};

describe("sendEnrollmentWelcome", () => {
    afterEach(() => {
        sendEmail.mockReset();
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    it("envía la bienvenida con el enlace al aula del curso", async () => {
        vi.stubEnv("STUDENT_PORTAL_URL", "https://portal.test");
        sendEmail.mockResolvedValue();

        await sendEnrollmentWelcome(enrollment);

        const [email] = sendEmail.mock.calls[0];
        expect(email.to).toBe("ana@example.com");
        expect(email.content.subject).toBe("¡Bienvenido a Full Stack, Ana!");
        expect(email.content.cta).toEqual({ label: "Entrar al aula", url: "https://portal.test/aula/full-stack" });
    });

    it("si el correo falla no lanza: solo lo registra", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => {});
        sendEmail.mockRejectedValue(new Error("Resend caído"));

        await expect(sendEnrollmentWelcome(enrollment)).resolves.toBeUndefined();
        expect(log).toHaveBeenCalled();
    });

    it("sin estudiante o curso en la respuesta no intenta enviar", async () => {
        vi.spyOn(console, "warn").mockImplementation(() => {});
        await sendEnrollmentWelcome({ id: "e2" });
        expect(sendEmail).not.toHaveBeenCalled();
    });
});
