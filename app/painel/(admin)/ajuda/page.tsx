import { LinkButton } from "@/components/ui/button";
import { uploadLimits } from "@/lib/upload-policy";
import type { UploadLimits } from "@/lib/upload-limits";

const topics = (limits: UploadLimits) => [
  { title: "Cadastrar e publicar um produto", steps: ["Em Produtos, use Cadastrar produto. Preencha nome, marca e categoria para salvar um rascunho.", "Cadastre cada combinação de tamanho e sabor como um produto. O preço, a descrição e as fotos adicionais são opcionais.", "Para publicar, adicione uma foto de capa real e escolha Disponível ou Indisponível. Confira os cinco requisitos no quadro Publicação e use Publicar.", "Abra Ver loja para conferir o catálogo. Um produto publicado aparece na próxima visita ou recarga."] },
  { title: "Entender a publicação e a disponibilidade", steps: ["Rascunho: o cadastro está salvo e aparece apenas no painel.", "Publicado: o produto aparece no catálogo. Disponível permite adicionar ao carrinho; Indisponível mantém o produto na vitrine com a opção de perguntar sobre reposição.", "Oculto: o cadastro e as fotos são preservados, mas o produto sai da vitrine. Use Publicar de novo quando quiser que ele volte.", "Excluir apaga o cadastro e as fotos definitivamente. Para apenas tirar o produto da loja, prefira Ocultar."] },
  { title: "Fotos, preços e categorias", steps: [`Envie JPG, PNG ou WebP com até ${limits.fileMb} MB por foto e até ${limits.totalMb} MB por envio. A capa aparece no catálogo; as fotos adicionais mostram detalhes da embalagem e do rótulo.`, "Digite o preço em reais, por exemplo 129,90. Sem valor, a loja mostra Consulte o preço. Produtos sem preço não entram no subtotal estimado do carrinho.", "Em Categorias, crie e renomeie os grupos do catálogo. Para excluir uma categoria, primeiro mova ou exclua os produtos que pertencem a ela."] },
  { title: "Salvar, corrigir e sair com segurança", steps: ["Alterações não salvas aparecem no quadro Publicação. Salve antes de sair. Se precisar descartar a edição, confirme Descartar e sair.", "No computador, Ctrl / ⌘ + S salva sem mudar a publicação. Pressione / fora de um campo para acessar a busca da lista de produtos.", "Se houver um erro, confira a mensagem e os campos destacados. Os dados digitados permanecem no formulário para você corrigir e tentar novamente.", "O carrinho prepara uma mensagem com os itens. O cliente precisa enviá-la no WhatsApp e combinar preço final, pagamento e entrega ou retirada com a loja."] },
];

export default function AdminHelpPage() {
  const limits = uploadLimits();
  return <div className="flex flex-col gap-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold text-muted-foreground">Guia do painel</p><h1 className="mt-1 font-headline text-3xl">Ajuda</h1><p className="mt-2 text-sm text-muted-foreground">Como manter os produtos e as categorias da Beco.</p></div>
      <LinkButton href="/painel" variant="outline">Voltar aos produtos</LinkButton>
    </div>
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
      {topics(limits).map(({ title, steps }, index) => <details key={title} open={index === 0} className="px-5 md:px-6">
        <summary className="min-h-control cursor-pointer rounded-md py-5 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring">{title}</summary>
        <ol className="list-decimal space-y-3 pb-6 pl-5 text-sm leading-relaxed text-muted-foreground">{steps.map(step => <li key={step}>{step}</li>)}</ol>
      </details>)}
    </div>
  </div>;
}
