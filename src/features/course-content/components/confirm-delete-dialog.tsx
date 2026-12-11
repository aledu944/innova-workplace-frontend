"use client";

import { Button } from "#/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "#/shared/components/ui/dialog";
import { Spinner } from "#/shared/components/ui/spinner";

interface Props {
    open: boolean;
    title: string;
    description: string;
    isPending?: boolean;
    onConfirm: () => void;
    onOpenChange: (open: boolean) => void;
}

export const ConfirmDeleteDialog = ({ open, title, description, isPending, onConfirm, onOpenChange }: Props) => (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                    Cancelar
                </Button>
                <Button variant="destructive" onClick={onConfirm} disabled={isPending}>
                    {isPending && <Spinner />}
                    Eliminar
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);
