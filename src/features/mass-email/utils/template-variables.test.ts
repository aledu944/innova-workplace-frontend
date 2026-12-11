import { describe, expect, it } from "vitest";

import { extractVariables, fillVariables, findUnknownVariables, hasVariables } from "./template-variables";

describe("fillVariables", () => {
    it("reemplaza variables conocidas, con o sin espacios", () => {
        expect(fillVariables("Hola {{nombre}}, bienvenido a {{ curso }}", { nombre: "Ana", curso: "React" })).toBe(
            "Hola Ana, bienvenido a React",
        );
    });

    it("una variable conocida sin valor queda vacía", () => {
        expect(fillVariables("Curso: {{curso}}.", {})).toBe("Curso: .");
    });

    it("deja intactas las variables desconocidas para que se noten", () => {
        expect(fillVariables("Hola {{nombr}}", { nombre: "Ana" })).toBe("Hola {{nombr}}");
    });

    it("escapa HTML en los valores solo si se pide", () => {
        const values = { nombre: '<img src=x onerror="alert(1)">' };
        expect(fillVariables("{{nombre}}", values, { escape: true })).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
        expect(fillVariables("{{nombre}}", values)).toBe(values.nombre);
    });

    it("no interpreta patrones especiales de replace en los valores", () => {
        expect(fillVariables("{{nombre}}", { nombre: "$& $1" })).toBe("$& $1");
    });
});

describe("extractVariables / findUnknownVariables", () => {
    it("lista variables sin repetir y detecta las desconocidas", () => {
        const text = "{{nombre}} {{curso}} {{nombre}} {{cupon}}";
        expect(extractVariables(text)).toEqual(["nombre", "curso", "cupon"]);
        expect(findUnknownVariables(text)).toEqual(["cupon"]);
    });

    it("hasVariables no arrastra estado entre llamadas", () => {
        expect(hasVariables("{{enlace_aula}}")).toBe(true);
        expect(hasVariables("{{enlace_aula}}")).toBe(true);
        expect(hasVariables("https://innova-code.dev")).toBe(false);
    });
});
