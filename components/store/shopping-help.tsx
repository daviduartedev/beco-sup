import { ChevronDownIcon } from "lucide-react";

const questions = [
  { title: "Como faço meu pedido?", answer: "Escolha os suplementos e adicione ao carrinho. Revise os produtos, os sabores e as quantidades. Toque em Continuar no WhatsApp e envie a mensagem pronta para a Beco confirmar o pedido." },
  { title: "O valor do carrinho já é o valor final?", answer: "O carrinho mostra um subtotal estimado dos produtos com preço informado. Produtos com preço a consultar não entram nessa soma. Confirme o valor total, o pagamento e as opções de entrega ou retirada com a loja pelo WhatsApp." },
  { title: "E se o produto estiver indisponível?", answer: "Use a ação de reposição no produto para perguntar à Beco quando ele volta. Um produto indisponível não pode ser adicionado ao carrinho." },
];

export function ShoppingHelp() {
  return <section id="como-comprar" aria-labelledby="ajuda-compra" className="theme-card border-t border-border bg-card text-card-foreground scroll-mt-48">
    <div className="mx-auto max-w-shop px-gutter py-8 md:py-10">
      <h2 id="ajuda-compra" className="font-headline text-xl md:text-2xl">Como comprar na Beco</h2>
      <div className="mt-4 divide-y divide-border">
        {questions.map(({ title, answer }) => <details key={title} className="group py-1">
          <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">{title}<ChevronDownIcon aria-hidden className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
          <p className="max-w-prose pb-4 text-sm leading-relaxed text-muted-foreground">{answer}</p>
        </details>)}
      </div>
    </div>
  </section>;
}
