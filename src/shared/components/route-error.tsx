import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlertIcon } from "lucide-react";

import { EmptyState } from "#/shared/components/empty-state";
import { Button } from "#/shared/components/ui/button";

export const RouteError = ({ reset }: ErrorComponentProps) => {
    const router = useRouter();

    const retry = () => {
        reset();
        router.invalidate();
    };

    return (
        <EmptyState
            icon={TriangleAlertIcon}
            title="No se pudo cargar la página"
            description="Puede que el servidor no esté respondiendo. Vuelve a intentarlo en unos segundos."
            action={
                <div className="flex gap-2">
                    <Button onClick={retry}>Reintentar</Button>
                    <Button variant="outline" asChild>
                        <Link to="/">Volver al inicio</Link>
                    </Button>
                </div>
            }
        />
    );
};
