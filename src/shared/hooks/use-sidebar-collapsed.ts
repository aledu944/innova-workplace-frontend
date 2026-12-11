import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "icw:sidebar-collapsed";

/** Estado colapsado del sidebar de escritorio, recordado en localStorage. */
export const useSidebarCollapsed = () => {
    // En SSR siempre expandido; se lee la preferencia al montar para no romper la hidratación.
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "true");
    }, []);

    const toggle = useCallback(() => {
        setCollapsed((current) => {
            window.localStorage.setItem(STORAGE_KEY, String(!current));
            return !current;
        });
    }, []);

    return { collapsed, toggle };
};
