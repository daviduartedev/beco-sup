"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "lucide-react";

import { signIn } from "@/app/painel/actions";
import { useFormAction } from "@/components/admin/use-form-action";
import { ToastNotice } from "@/components/feedback/toast-notice";

const fieldClass =
  "h-12 w-full rounded-lg border border-input bg-background pr-12 pl-11 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ink focus-visible:ring-3 focus-visible:ring-primary/60 aria-invalid:border-destructive";

export function LoginForm({ notice }: { notice?: string }) {
  const [state, onSubmit, pending] = useFormAction(signIn, { pendingMessage: "Entrando..." });
  const [showHelp, setShowHelp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const error = state.error ?? notice;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {notice && <ToastNotice kind="error" message={notice} queryKey="erro" />}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          E-mail
        </label>
        <div className="relative">
        <MailIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          required
          aria-invalid={Boolean(error) || undefined}
          className={fieldClass}
        />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium">
          Senha
        </label>
        <div className="relative">
        <LockIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Senha"
          required
          aria-invalid={Boolean(error) || undefined}
          className={fieldClass}
        />
        <button type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-pressed={showPassword} onClick={() => setShowPassword((show) => !show)} className="absolute top-0.5 right-0.5 grid size-control place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
          {showPassword ? <EyeOffIcon aria-hidden className="size-4" /> : <EyeIcon aria-hidden className="size-4" />}
        </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-lg bg-primary text-base font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ink disabled:opacity-60"
      >
        {pending ? "Entrando..." : "Entrar"}
      </button>

      <div>
        <button
          type="button"
          aria-expanded={showHelp}
          aria-controls="ajuda-senha"
          onClick={() => setShowHelp((open) => !open)}
          className="rounded-sm text-sm text-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
        >
          Esqueci minha senha
        </button>
        {showHelp && (
          <p id="ajuda-senha" className="mt-2 text-sm text-muted-foreground">
            Peça ao responsável pela loja para redefinir sua senha.
          </p>
        )}
      </div>
    </form>
  );
}
