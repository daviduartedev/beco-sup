import { ArrowDownIcon } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";

/**
 * Hero: texto centralizado na coluna esquerda e a foto da loja encostada à direita,
 * com a altura inteira do hero. Cabe na primeira tela (até 44rem de altura).
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-titulo"
      className="theme-yellow relative isolate flex flex-col overflow-hidden bg-hero md:block md:h-[min(calc(100dvh-4rem),44rem)] md:min-h-[34rem]"
    >
      {/* Foto da loja. No desktop fica à direita, afastada da borda, apoiada na base e dissolvendo no topo e nas laterais. */}
      <img
        src="/hero/beco-loja.jpg"
        alt="Equipe da Beco Suplementos na loja, em frente ao letreiro da marca"
        width={618}
        height={592}
        fetchPriority="high"
        className="order-last mx-auto block aspect-[618/592] w-full max-w-md [mask-image:linear-gradient(to_bottom,transparent,black_18%)] md:absolute md:right-[9%] md:bottom-0 xl:right-[14%] md:-z-10 md:h-[86%] md:w-auto md:max-w-[50%] md:object-cover md:object-top md:[mask-composite:intersect] md:[mask-image:linear-gradient(to_right,transparent,black_32%,black_86%,transparent),linear-gradient(to_bottom,transparent,black_16%)] md:[-webkit-mask-composite:source-in]"
      />

      <div className="mx-auto flex h-full max-w-store flex-col px-gutter md:flex-row md:items-center">
        <div className="flex flex-col items-center py-12 text-center md:w-[52%] md:py-0">
          <p className="eyebrow tag-ink">Sua loja de suplementos</p>
          <h1 id="hero-titulo" className="mt-5 font-headline text-4xl sm:text-5xl 2xl:text-6xl">
            <span className="block whitespace-nowrap">Combustível para</span>
            <span className="mt-2 block whitespace-nowrap">
              o seu <span className="inline-block rounded-md bg-ink px-3 pb-1 text-primary shadow-pop">treino</span>
            </span>
          </h1>
          <p className="mt-6 max-w-md text-base font-medium text-foreground/80 md:text-lg">
            Whey, creatina, pré-treino, vitaminas e aminoácidos. Monte o carrinho e envie o pedido pelo
            WhatsApp em poucos toques.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LinkButton href="#catalogo" variant="ink" size="lg" className="px-6 tracking-[0.06em] uppercase shadow-glow">
              Ver produtos
              <ArrowDownIcon aria-hidden data-icon="inline-end" className="size-4" />
            </LinkButton>
            <LinkButton
              href={whatsappUrl(storeConfig.whatsappNumber, "Olá, Beco! Vim pelo site e quero tirar uma dúvida.")}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              variant="outline"
              className="border-2 border-ink bg-card/60 px-5 hover:bg-ink hover:text-primary"
            >
              <WhatsappLogo className="size-4" />
              Falar no WhatsApp
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
