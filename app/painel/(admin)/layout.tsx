import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ExternalLinkIcon, LogOutIcon } from "lucide-react";

import { signOut } from "@/app/painel/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { ActionButton } from "@/components/admin/action-button";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Painel | Beco Suplementos",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = await requireAdmin();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="theme-ink sticky top-0 z-40 border-b border-border bg-ink shadow-bar">
        <div className="mx-auto flex min-h-16 max-w-store flex-wrap items-center gap-x-4 gap-y-2 px-gutter py-2">
          <a href="/painel" className="mr-auto flex min-h-control items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring sm:mr-0">
            <img src="/brand/beco-logo.png" alt="" width={32} height={32} className="size-8 rounded-md" />
            <span className="font-headline text-base sm:text-lg">
              Painel<span className="text-primary">.</span>Beco
            </span>
          </a>
          <AdminNav />
          <div className="flex items-center gap-2 sm:ml-auto">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-control-sm items-center gap-1.5 rounded-md px-3 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring sm:inline-flex"
            >
              Ver loja
              <ExternalLinkIcon aria-hidden className="size-3.5" />
            </a>
            <span className="hidden text-xs text-muted-foreground md:inline">{user.email}</span>
            <ActionButton action={signOut} pendingMessage="Saindo...">
              <LogOutIcon aria-hidden className="size-4" />
              Sair
            </ActionButton>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-store flex-1 px-gutter py-8 md:py-10">{children}</main>
    </div>
  );
}
