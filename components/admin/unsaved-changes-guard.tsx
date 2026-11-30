"use client";

import { useEffect, useRef, useState } from "react";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { notify } from "@/lib/notifications";

export function UnsavedChangesGuard({ dirty, pending }: { dirty: boolean; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const leave = useRef<{ action: () => void; form: boolean } | null>(null);
  const bypass = useRef(false);

  useEffect(() => {
    if (!dirty && !pending) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      if (bypass.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    function protect(event: Event, action: () => void, form = false) {
      if (bypass.current || event.defaultPrevented) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (pending) {
        notify.info("Aguarde o salvamento terminar antes de sair.", "salvamento-em-andamento");
        return;
      }
      leave.current = { action, form };
      setOpen(true);
    }
    function click(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
      const destination = new URL(link.href, location.href);
      if (!["http:", "https:"].includes(destination.protocol)) return;
      if (destination.pathname === location.pathname && destination.search === location.search && destination.hash) return;
      protect(event, () => location.assign(destination.href));
    }
    function submit(event: SubmitEvent) {
      const form = event.target;
      // O campo oculto name="id" pode substituir form.id no acesso nativo.
      if (!(form instanceof HTMLFormElement) || form.getAttribute("id") === "product-form" || form.hasAttribute("data-ignore-unsaved")) return;
      const button = event.submitter;
      protect(event, () => form.requestSubmit(button instanceof HTMLButtonElement || button instanceof HTMLInputElement ? button : undefined), true);
    }
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    document.addEventListener("submit", submit, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
      document.removeEventListener("submit", submit, true);
    };
  }, [dirty, pending]);

  return <ConfirmationDialog isOpen={open} onOpenChange={setOpen} title="Sair sem salvar?" description="Há alterações neste produto que ainda não foram salvas. Continue editando ou descarte as alterações para sair." confirmLabel="Descartar e sair" cancelLabel="Continuar editando" onConfirm={() => { bypass.current = true; setOpen(false); const destination = leave.current; destination?.action(); if (destination?.form) queueMicrotask(() => { bypass.current = false; }); }} />;
}
