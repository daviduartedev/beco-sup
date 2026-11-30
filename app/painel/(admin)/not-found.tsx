import { RecoveryState } from "@/components/feedback/recovery-state";
import { LinkButton } from "@/components/ui/button";

export default function AdminNotFound() {
  return <RecoveryState title="Cadastro não encontrado" description="Este cadastro pode ter sido excluído ou o link pode ter mudado. Volte à lista de produtos para continuar."><LinkButton href="/painel">Voltar aos produtos</LinkButton></RecoveryState>;
}
