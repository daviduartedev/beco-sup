"use client";

import { useId } from "react";
import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import { Button } from "@/components/ui/button";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  pending?: boolean;
  destructive?: boolean;
  onConfirm: () => void;
};

export function ConfirmationDialog({ isOpen, onOpenChange, title, description, confirmLabel, cancelLabel = "Cancelar", pending = false, destructive = true, onConfirm }: Props) {
  const descriptionId = useId();
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable={!pending} isKeyboardDismissDisabled={pending} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-gutter">
      <Modal className="w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-raised max-h-[calc(100dvh-2rem)]">
        <Dialog role="alertdialog" aria-describedby={descriptionId} className="outline-none">
          <Heading slot="title" className="font-headline text-xl">{title}</Heading>
          <p id={descriptionId} className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" autoFocus isDisabled={pending} onPress={() => onOpenChange(false)}>{cancelLabel}</Button>
            <Button variant={destructive ? "destructive" : "ink"} isDisabled={pending} onPress={onConfirm}>{confirmLabel}</Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
