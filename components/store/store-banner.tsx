import { ArrowUpRightIcon } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";

export function StoreBanner() {
  return (
    <section aria-labelledby="banner-beco-titulo" className="theme-yellow bg-hero relative isolate overflow-hidden">
      <div className="relative mx-auto flex min-h-80 max-w-shop items-center px-gutter sm:min-h-96 lg:min-h-[29rem]">
        <div className="absolute inset-y-0 right-0 -z-10 w-[49%] [mask-image:linear-gradient(to_right,transparent,black_32%,black_94%,transparent)] sm:w-[45%] lg:w-[32rem]">
          <img src="/hero/beco-loja.jpg" alt="Beco Suplementos: atendimento na loja, em frente ao letreiro amarelo da marca" width={618} height={592} fetchPriority="high" decoding="async" className="size-full object-cover object-top" />
        </div>

        <div className="w-[60%] py-8 sm:w-[62%] sm:py-12 lg:w-[64%]">
          <p className="mb-3 text-xs font-semibold text-ink sm:text-sm">Beco Suplementos</p>
          <h1 id="banner-beco-titulo" className="max-w-2xl font-headline text-3xl leading-[1.05] text-ink sm:text-5xl lg:text-6xl">
            Seu treino<br />começa na Beco.
          </h1>
          <p className="mt-5 hidden max-w-md text-base leading-relaxed text-ink sm:block">
            Whey, creatina, pré-treino e muito mais. Escolha seus suplementos e conte com o atendimento da nossa loja.
          </p>
          <LinkButton href={whatsappUrl(storeConfig.whatsappNumber, "Olá, Beco! Vim pelo site e quero conhecer os suplementos da loja.")} target="_blank" rel="noopener noreferrer" variant="ink" size="lg" className="mt-6 gap-2 px-3 text-sm sm:mt-7 sm:px-6 sm:text-base">
            Fale com a Beco
            <ArrowUpRightIcon aria-hidden className="size-4" />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
