"use client";

import { useEffect, useRef } from "react";
import {
  CircleCheckIcon,
  CircleSlashIcon,
  MinusIcon,
  PlusIcon,
} from "lucide-react";

import { Button, LinkButton } from "@/components/ui/button";
import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { useCart } from "@/components/store/cart-provider";
import { formatPrice, versionLabel, type Product } from "@/lib/catalog";
import { MAX_QUANTITY } from "@/lib/cart-store";
import { storeConfig } from "@/lib/store-config";
import { buildRestockMessage, whatsappUrl } from "@/lib/whatsapp";

export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const { quantityOf, add, change } = useCart();
  const inCart = quantityOf(product.id);
  const version = versionLabel(product);
  const titleId = `produto-${product.id}`;
  const actionRef = useRef<HTMLDivElement>(null);
  const keepFocus = useRef(false);
  const href = `/produtos/${product.slug}`;

  // O controle troca entre "Adicionar" e o seletor de quantidade.
  // Quando a troca vem de um clique ou tecla neste card, o foco segue para o controle novo.
  useEffect(() => {
    if (!keepFocus.current) return;
    keepFocus.current = false;
    if (document.activeElement === document.body) {
      actionRef.current?.querySelector<HTMLElement>(inCart ? "button:last-of-type" : "button")?.focus();
    }
  }, [inCart]);

  function update(quantity: number) {
    keepFocus.current = (inCart === 0) !== (quantity === 0);
    if (quantity > inCart) add(product.id);
    else change(product.id, quantity);
  }

  return (
    <article
      aria-labelledby={titleId}
      className="theme-card group/card flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-card transition-[border-color,box-shadow] duration-200 hover:border-ink hover:shadow-raised"
    >
      <a href={href} tabIndex={-1} aria-hidden className="relative block overflow-hidden bg-media">
        <img
          src={product.image}
          alt={`${product.name} ${product.brand}, ${version}`}
          width={600}
          height={600}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={
            product.available
              ? "aspect-square w-full object-cover transition-transform duration-200 motion-safe:group-hover/card:scale-[1.03]"
              : "aspect-square w-full object-cover opacity-60 grayscale"
          }
        />
        <span className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-ink px-2 py-1 text-[0.65rem] font-semibold text-primary sm:top-3 sm:left-3 sm:text-xs">
          {product.categoryName}
        </span>
      </a>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-xs font-medium text-muted-foreground">{product.brand}</p>
        <h3 id={titleId} className="mt-1.5 text-sm leading-snug font-semibold sm:text-base">
          <a href={href} className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring">
            {product.name}
          </a>
        </h3>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{version}</p>
        <p
          className={
            product.available
              ? "mt-2 flex items-center gap-1.5 text-xs font-semibold text-success"
              : "mt-2 flex items-center gap-1.5 text-xs font-semibold text-unavailable"
          }
        >
          {product.available ? (
            <CircleCheckIcon aria-hidden className="size-3.5" />
          ) : (
            <CircleSlashIcon aria-hidden className="size-3.5" />
          )}
          {product.available ? "Disponível" : "Indisponível"}
        </p>

        <div ref={actionRef} className="mt-auto flex flex-col items-stretch gap-3 pt-4">
          {product.priceCents === null ? (
            <p className="text-sm font-semibold text-muted-foreground sm:text-base">Consulte o preço</p>
          ) : (
            <p className="font-headline text-xl tabular-nums sm:text-2xl">{formatPrice(product.priceCents)}</p>
          )}

          {!product.available ? (
            <LinkButton
              variant="outline"
              size="lg"
              className="w-full px-2 text-xs sm:text-sm"
              href={whatsappUrl(storeConfig.whatsappNumber, buildRestockMessage(product))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Perguntar sobre reposição de ${product.name}, ${version}, no WhatsApp`}
            >
              <WhatsappLogo className="size-4" />
              Avisar reposição
            </LinkButton>
          ) : inCart > 0 ? (
            <div
              role="group"
              aria-label={`${product.name}, ${version}: ${inCart} no carrinho`}
              className="flex min-h-control items-center justify-between rounded-lg border border-input bg-secondary"
            >
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={
                  inCart === 1
                    ? `Remover ${product.name}, ${version}, do carrinho`
                    : `Diminuir quantidade de ${product.name}, ${version}`
                }
                onPress={() => update(inCart - 1)}
                className="hover:bg-ink/10"
              >
                <MinusIcon aria-hidden />
              </Button>
              <span className="min-w-6 text-center text-sm font-bold tabular-nums">{inCart}</span>
              <Button
                variant="ink"
                size="icon-lg"
                aria-label={`Aumentar quantidade de ${product.name}, ${version}`}
                isDisabled={inCart >= MAX_QUANTITY}
                onPress={() => update(inCart + 1)}
              >
                <PlusIcon aria-hidden />
              </Button>
            </div>
          ) : (
            <Button
              aria-label={`Adicionar ${product.name}, ${version}, ao carrinho`}
              onPress={() => update(inCart + 1)}
            >
              <PlusIcon aria-hidden className="size-4" />
              Adicionar
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
