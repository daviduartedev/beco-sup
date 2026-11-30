"use client";

import { useEffect } from "react";

export function useSearchShortcut(inputId: string) {
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.defaultPrevented) return;
      const active = document.activeElement;
      if (active instanceof HTMLElement && (active.isContentEditable || active.closest("input,textarea,select,[role=combobox]"))) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      const input = document.getElementById(inputId);
      if (input instanceof HTMLInputElement) {
        event.preventDefault();
        input.focus();
        input.select();
      }
    }
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [inputId]);
}
