"use client";

import { RecoveryState } from "@/components/feedback/recovery-state";
import { ToastNotice } from "@/components/feedback/toast-notice";
import { Button, LinkButton } from "@/components/ui/button";

export default function AdminError({ retry }: { retry: () => void }) {
  return <>
    <ToastNotice kind="error" message="Não foi possível carregar esta parte do painel. Tente novamente." id="erro-painel" />
    <RecoveryState title="Não foi possível carregar o painel" description="Tente novamente. Se uma ação foi interrompida, confira o cadastro antes de reenviar para evitar alterações duplicadas.">
      <Button onPress={() => retry()}>Tentar novamente</Button><LinkButton href="/painel" variant="outline">Voltar aos produtos</LinkButton>
    </RecoveryState>
  </>;
}
