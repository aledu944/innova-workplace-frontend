import { cn } from "#/shared/lib/utils";

/** Los `< >` del logo: la firma visual del panel (menú activo, vacíos, login). */
export const Chevrons = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 48 32" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cn("h-4 w-6", className)}>
        <path d="M17 4 5 16l12 12" />
        <path d="m31 4 12 12-12 12" />
    </svg>
);
