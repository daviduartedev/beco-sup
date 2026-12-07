"use client";

import type { MouseEvent, ReactNode } from "react";

import { InstagramLogo } from "@/components/store/instagram-logo";
import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { useCart } from "@/components/store/cart-provider";
import { useCatalog } from "@/components/store/catalog-context";
import { ALL_CATEGORIES, type CategoryFilter } from "@/lib/catalog";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { ShoppingHelp } from "@/components/store/shopping-help";

const linkClass =
  "inline-flex min-h-control items-center rounded-sm text-sm text-foreground outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring";

/* O rodapé mostra só as principais categorias; o resto fica em "Outros". */
const FEATURED_CATEGORIES = 5;

const contactUrl = whatsappUrl(storeConfig.whatsappNumber, "Olá, Beco! Quero tirar uma dúvida.");

function Column({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="text-sm font-medium text-primary/80">
        {title}
      </h2>
      <ul className="mt-3 flex flex-col gap-1">{children}</ul>
    </nav>
  );
}

export function SiteFooter({ onCategoryLink }: { onCategoryLink: (category: CategoryFilter) => void }) {
  const { setOpen } = useCart();
  const { categories } = useCatalog();
  const featured = categories.slice(0, FEATURED_CATEGORIES);
  const links: { id: CategoryFilter; name: string }[] = [
    { id: ALL_CATEGORIES, name: "Todos os produtos" },
    ...featured,
    ...(categories.length > featured.length ? [{ id: ALL_CATEGORIES, name: "Outros" }] : []),
  ];

  function follow(event: MouseEvent<HTMLAnchorElement>, category: CategoryFilter) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onCategoryLink(category);
  }

  return (
    <footer className="theme-ink bg-ink">
      <ShoppingHelp />
      <div className="mx-auto grid max-w-shop grid-cols-2 gap-x-6 gap-y-10 px-gutter py-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <img src="/brand/beco-logo.png" alt="Beco Suplementos" width={56} height={56} className="size-14 rounded-md" />
          <p className="mt-4 max-w-56 text-sm leading-relaxed text-muted-foreground">
            Whey, creatina, pré-treino, vitaminas e aminoácidos, com pedido e atendimento pelo WhatsApp.
          </p>
          {storeConfig.address && <p className="mt-3 text-sm text-muted-foreground">{storeConfig.address}</p>}
          {storeConfig.openingHours && <p className="mt-1 text-sm text-muted-foreground">{storeConfig.openingHours}</p>}
        </div>

        <Column id="rodape-catalogo" title="Catálogo">
          {links.map((link) => (
            <li key={`${link.id}-${link.name}`}>
              <a
                href={link.id === ALL_CATEGORIES ? "/#catalogo" : `/?categoria=${link.id}#catalogo`}
                onClick={(event) => follow(event, link.id)}
                className={linkClass}
              >
                {link.name}
              </a>
            </li>
          ))}
        </Column>

        <Column id="rodape-atendimento" title="Atendimento">
          <li>
            <a href={contactUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              WhatsApp da loja
            </a>
          </li>
          <li>
            <a href={storeConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Instagram
            </a>
          </li>
          <li>
            <button type="button" onClick={() => setOpen(true)} className={linkClass}>
              Ver meu carrinho
            </button>
          </li>
        </Column>

        <Column id="rodape-loja" title="Loja">
          <li><a href="#como-comprar" className={linkClass}>Como comprar</a></li>
          <li>
            <a href="/" className={linkClass}>
              Início
            </a>
          </li>
        </Column>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-shop flex-wrap items-center justify-between gap-4 px-gutter py-5">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Beco Suplementos. Todos os direitos reservados.
          </p>
          <ul className="flex items-center gap-1" aria-label="Redes da Beco">
            <li>
              <a
                href={storeConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da Beco Suplementos"
                className="grid size-control place-items-center rounded-md text-foreground outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring"
              >
                <InstagramLogo className="size-5" />
              </a>
            </li>
            <li>
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp da Beco Suplementos"
                className="grid size-control place-items-center rounded-md text-foreground outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring"
              >
                <WhatsappLogo className="size-5" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
