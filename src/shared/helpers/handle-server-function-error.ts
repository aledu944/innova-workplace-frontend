import { isRedirect } from "@tanstack/react-router";
import { isAxiosError } from "axios";

export const handleServerFunctionError = (error: unknown) => {
    // Sesión vencida: el redirect al login lo hace el router, no se convierte en mensaje de error.
    if (isRedirect(error)) throw error;

    if( isAxiosError(error) ) {

        if (error.response?.data.message ) {
            return {
                data: null,
                error: error.response.data.message,
            };
        } else {
            return {
                data: null,
                error: "Error en la solicitud al servidor",
            };
        }
    }

    return {
        data: null,
        error: "Error desconocido",
    };
}