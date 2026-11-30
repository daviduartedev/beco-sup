"use client";

import type { ReactNode } from "react";
import { useFormAction } from "@/components/admin/use-form-action";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/app/painel/actions";

type Props = {
  action: () => Promise<FormState | void>;
  children: ReactNode;
  pendingMessage: string;
  variant?: "outline" | "destructive";
  ariaLabel?: string;
  className?: string;
};

export function ActionButton({ action, children, pendingMessage, variant = "outline", ariaLabel, className }: Props) {
  const [, onSubmit, pending] = useFormAction(async () => {
    const result = await action();
    return typeof result === "object" ? result : {};
  }, { pendingMessage });
  return (
    <form onSubmit={onSubmit} aria-busy={pending} className={className}>
      <Button type="submit" variant={variant} isDisabled={pending} aria-label={ariaLabel} className="border-border">
        {pending ? pendingMessage : children}
      </Button>
    </form>
  );
}
