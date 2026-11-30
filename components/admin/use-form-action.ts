"use client";

import { startTransition, useActionState, useRef, type FormEvent } from "react";
import { unstable_rethrow } from "next/navigation";

import type { FormState } from "@/app/painel/actions";
import { notify } from "@/lib/notifications";

/**
 * Envia o formulário para uma Server Action sem o reset automático do React 19,
 * para que um erro de validação não apague o que a pessoa digitou.
 * O botão que enviou (ex.: intent=publicar) entra no FormData.
 */
export function useFormAction(action: (prev: FormState, form: FormData) => Promise<FormState>, options: { pendingMessage?: string } = {}) {
  const submitting = useRef(false);
  const [state, dispatch, pending] = useActionState<FormState, FormData>(async (prev, form) => {
    const id = notify.loading(options.pendingMessage ?? "Salvando...");
    let settled = false;
    try {
      const result = await action(prev, form);
      const error = result.error ?? Object.values(result.fieldErrors ?? {})[0];
      if (error || result.success) {
        notify.settle(id, result.notificationKind ?? (error ? "error" : "success"), error ?? result.success!);
        settled = true;
      }
      return result;
    } catch (error) {
      // Redirecionamentos e 404 continuam sob controle do Next.js.
      unstable_rethrow(error);
      const message = "Não foi possível concluir a ação. Seus campos foram preservados. Tente novamente.";
      notify.settle(id, "error", message);
      settled = true;
      return { error: message };
    } finally {
      if (!settled) notify.dismiss(id);
      submitting.current = false;
    }
  }, {});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget, submitter instanceof HTMLButtonElement ? submitter : null);
    startTransition(() => dispatch(form));
  }

  return [state, onSubmit, pending] as const;
}
