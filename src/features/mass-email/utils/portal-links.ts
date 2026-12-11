/**
 * Rutas del portal del estudiante (Innova-Code-Web). Si cambian allá, cambiar aquí.
 * - `/aula`: cursos del estudiante · `/aula/:slug`: clases y material del curso
 * - `/cursos/:slug`: página pública · `/estudiantes/certificates/:id`: certificado
 */
const trimSlash = (url: string) => url.replace(/\/+$/, "");

export const portalLinks = (portalUrl: string) => {
    const base = trimSlash(portalUrl);

    return {
        myCourses: () => `${base}/aula`,
        classroom: (slug: string) => `${base}/aula/${encodeURIComponent(slug)}`,
        catalog: () => `${base}/cursos`,
        course: (slug: string) => `${base}/cursos/${encodeURIComponent(slug)}`,
        certificate: (certificateId: string) => `${base}/estudiantes/certificates/${encodeURIComponent(certificateId)}`,
    };
};
