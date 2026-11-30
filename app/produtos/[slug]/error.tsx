"use client";

import { Button, LinkButton } from "@/components/ui/button";
import { ToastNotice } from "@/components/feedback/toast-notice";

export default function ProductError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-store flex-1 flex-col items-start gap-4 px-gutter py-12">
      <ToastNotice kind="error" message="Não foi possível carregar o produto. Tente novamente." id="erro-produto" />
      <h1 className="font-headline text-3xl">Não foi possível carregar o produto</h1>
      <p className="text-muted-foreground">Tente novamente para consultar o preço e a disponibilidade.</p>
      <div className="flex flex-wrap gap-3">
        <Button onPress={() => retry()}>Tentar novamente</Button>
        <LinkButton href="/#catalogo" variant="outline">Voltar ao catálogo</LinkButton>
      </div>
    </main>
  );
}
