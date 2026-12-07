import { ArrowDownIcon, ArrowUpRightIcon, MessageCircleIcon, StoreIcon, ZapIcon } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";

const highlights = [
  { icon: MessageCircleIcon, label: "Pedido pelo WhatsApp" },
  { icon: StoreIcon, label: "Atendimento da loja" },
  { icon: ZapIcon, label: "Resposta rápida" },
];

export function StoreBanner() {
  return (
    <section aria-labelledby="banner-beco-titulo" className="theme-yellow bg-hero relative isolate overflow-hidden">
      <div className="mx-auto grid max-w-shop grid-cols-[1fr_auto] items-center gap-5 px-gutter py-8 sm:gap-10 sm:py-10 lg:gap-16 lg:py-12">
        <div className="min-w-0">
          <p className="tag-ink eyebrow mb-4 text-[0.625rem] sm:text-xs">Beco Suplementos</p>
          <h1 id="banner-beco-titulo" className="font-headline text-3xl leading-[1.02] text-ink sm:text-5xl lg:text-6xl xl:text-7xl">
            Seu treino
            <br />
            começa na{" "}
            <span className="relative whitespace-nowrap">
              <span className="relative z-10">Beco.</span>
              <span aria-hidden className="absolute inset-x-0 bottom-[0.08em] -z-0 h-[0.28em] rounded-sm bg-white/60" />
            </span>
          </h1>
          <p className="mt-5 hidden max-w-md text-base leading-relaxed text-ink/85 sm:block lg:text-lg">
            Whey, creatina, pré-treino e muito mais. Escolha seus suplementos e conte com o atendimento da nossa loja.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
            <LinkButton
              href={whatsappUrl(storeConfig.whatsappNumber, "Olá, Beco! Vim pelo site e quero conhecer os suplementos da loja.")}
              target="_blank"
              rel="noopener noreferrer"
              variant="ink"
              size="lg"
              className="gap-2 px-4 text-sm shadow-glow sm:px-6 sm:text-base"
            >
              Fale com a Beco
              <ArrowUpRightIcon aria-hidden className="size-4" />
            </LinkButton>
            <LinkButton
              href="#catalogo"
              variant="ghost"
              size="lg"
              className="hidden gap-2 px-4 text-base text-ink hover:bg-ink/10 sm:inline-flex"
            >
              Ver produtos
              <ArrowDownIcon aria-hidden className="size-4" />
            </LinkButton>
          </div>

          <ul className="mt-8 hidden flex-wrap gap-x-6 gap-y-2 border-t border-ink/15 pt-5 md:flex" aria-label="Por que comprar na Beco">
            {highlights.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm font-medium text-ink">
                <Icon aria-hidden className="size-4" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative w-32 rotate-2 sm:w-60 md:w-72 lg:w-[22rem]">
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-ink shadow-pop sm:border-[3px]">
            <img
              src="/hero/beco-loja.jpg"
              alt="Beco Suplementos: atendimento na loja, em frente ao letreiro amarelo da marca"
              width={618}
              height={592}
              fetchPriority="high"
              decoding="async"
              className="aspect-[20/21] size-full object-cover object-top"
            />
          </div>
          <figcaption className="tag-ink absolute -bottom-3 -left-3 hidden -rotate-3 px-3 py-1.5 text-sm font-semibold shadow-pop sm:inline-flex">
            Loja física · atendimento de verdade
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
