import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";

const message = "Olá, Beco! Vim pelo site e quero tirar uma dúvida sobre os produtos.";

/** Atalho fixo para o WhatsApp da loja, no canto inferior direito. */
export function WhatsappFloat() {
  return (
    <a
      href={whatsappUrl(storeConfig.whatsappNumber, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Beco no WhatsApp (abre em nova aba)"
      className="group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-raised ring-4 ring-white outline-none transition-transform hover:scale-105 focus-visible:ring-ink motion-reduce:transition-none md:right-6 md:bottom-6 md:size-16"
    >
      <WhatsappLogo className="size-7 md:size-8" />
      <span
        aria-hidden
        className="pointer-events-none absolute right-full mr-3 hidden rounded-md bg-ink px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-ink-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
      >
        Fale com a gente
      </span>
    </a>
  );
}
