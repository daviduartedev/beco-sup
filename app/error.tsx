"use client";

import { RecoveryState } from "@/components/feedback/recovery-state";
import { ToastNotice } from "@/components/feedback/toast-notice";
import { Button, LinkButton } from "@/components/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <main className="mx-auto w-full max-w-store flex-1 px-gutter py-10">
    <ToastNotice kind="error" message="Não foi possível abrir esta página. Tente novamente." id="erro-pagina" />
    <RecoveryState title="Não foi possível abrir esta página" description="Pode ter ocorrido uma falha de conexão. Tente novamente ou volte ao catálogo para continuar.">
      <Button onPress={() => retry()}>Tentar novamente</Button><LinkButton href="/" variant="outline">Voltar ao catálogo</LinkButton>
    </RecoveryState>
  </main>;
}
