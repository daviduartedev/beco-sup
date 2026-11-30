import { RecoveryState } from "@/components/feedback/recovery-state";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return <main className="mx-auto flex w-full max-w-store flex-1 flex-col gap-6 px-gutter py-10">
    <a href="/" className="w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring"><img src="/brand/beco-logo.png" alt="Beco Suplementos, página inicial" width={64} height={64} className="rounded-md" /></a>
    <RecoveryState title="Página não encontrada" description="Este link pode ter mudado ou o produto pode ter saído da vitrine. Volte ao catálogo para encontrar os suplementos disponíveis."><LinkButton href="/#catalogo">Ver catálogo</LinkButton></RecoveryState>
  </main>;
}
