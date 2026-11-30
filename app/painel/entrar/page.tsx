import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { currentAdmin } from "@/lib/admin";
import { ToastNotice } from "@/components/feedback/toast-notice";

export const metadata: Metadata = {
  title: "Entrar no painel | Beco Suplementos",
  robots: { index: false, follow: false },
};

export default async function SignInPage({ searchParams }: PageProps<"/painel/entrar">) {
  if (await currentAdmin()) redirect("/painel");
  const { erro, saiu } = await searchParams;
  const notice = erro === "sem-acesso" ? "Esta conta não tem acesso ao painel. Peça um convite para a Beco." : undefined;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ink px-gutter py-10">
      {saiu === "1" && <ToastNotice kind="info" message="Você saiu do painel." queryKey="saiu" />}
      <a href="/" className="theme-ink flex min-h-control items-center gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <img src="/brand/beco-logo.png" alt="" width={44} height={44} className="size-11 rounded-md" />
        <span className="font-headline text-xl">Beco Suplementos<span className="text-primary">.</span></span>
      </a>
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-raised sm:p-9">
        <p className="text-xs font-semibold text-muted-foreground">Painel da loja</p>
        <h1 className="mt-2 font-headline text-2xl">Seu catálogo em dia.</h1>
        <p className="mt-3 mb-7 text-sm text-muted-foreground">Entre para gerenciar produtos, preços e disponibilidade.</p>
        <LoginForm notice={notice} />
      </section>
      <a href="/" className="theme-ink inline-flex min-h-control items-center rounded-md px-3 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">Voltar à loja</a>
    </main>
  );
}
