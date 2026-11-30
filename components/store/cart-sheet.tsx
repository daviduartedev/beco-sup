"use client";

import { useEffect, useRef } from "react";
import { MinusIcon, PlusIcon, ShoppingCartIcon, Trash2Icon } from "lucide-react";

import { Button, LinkButton } from "@/components/ui/button";
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { itemsText, useCart } from "@/components/store/cart-provider";
import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { useCatalog } from "@/components/store/catalog-context";
import { formatPrice, versionLabel } from "@/lib/catalog";
import { MAX_QUANTITY } from "@/lib/cart-store";
import { storeConfig } from "@/lib/store-config";
import { buildCartMessage, lineTotalCents, whatsappUrl } from "@/lib/whatsapp";

export function CartSheet() {
  const {
    lines,
    itemCount,
    subtotalCents,
    unpricedLines,
    change,
    remove,
    lastRemoved,
    undoRemove,
    isOpen,
    setOpen,
  } = useCart();
  const undoRef = useRef<HTMLButtonElement>(null);

  // Depois de remover, o foco vai para "Desfazer" em vez de se perder.
  useEffect(() => {
    if (isOpen && lastRemoved) undoRef.current?.focus();
  }, [isOpen, lastRemoved]);

  const { findProduct } = useCatalog();
  const removedName = lastRemoved ? findProduct(lastRemoved.id)?.name : null;
  const message = lines.length ? buildCartMessage(lines) : "";

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={setOpen}
      side="right"
      className="w-full gap-0 border-border bg-surface text-foreground data-[side=right]:w-full data-[side=right]:sm:max-w-md"
    >
      <SheetHeader className="border-b border-border px-5 py-4 pr-14">
        <SheetTitle className="font-headline text-2xl">
          Seu carrinho
        </SheetTitle>
        <SheetDescription>{itemsText(itemCount)}</SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5">
        {lines.length === 0 ? (
          <div className="flex flex-col items-start gap-3 py-8">
            <ShoppingCartIcon aria-hidden className="size-8 text-muted-foreground" />
            <p className="font-headline text-2xl">Seu carrinho está vazio</p>
            <p className="text-muted-foreground">
              Adicione produtos do catálogo para montar o pedido e enviar pelo WhatsApp.
            </p>
            <Button size="lg" slot="close">
              Ver produtos
            </Button>
          </div>
        ) : (
          <ul aria-label="Itens do carrinho" className="divide-y divide-border">
            {lines.map(({ product, quantity }) => {
              const version = versionLabel(product);
              const total = lineTotalCents({ product, quantity });
              return (
                <li key={product.id} className="grid grid-cols-[4.5rem_1fr] gap-3 py-4">
                  <img
                    src={product.image}
                    alt=""
                    width={72}
                    height={72}
                    className="size-18 rounded-lg bg-media object-cover"
                  />
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 basis-32 grow break-words">
                        <p className="font-semibold leading-snug">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.brand} · {version}
                        </p>
                      </div>
                      <p className="shrink-0 text-right font-semibold tabular-nums">
                        {total === null ? "A consultar" : formatPrice(total)}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {product.priceCents === null
                        ? "Preço a confirmar pela loja"
                        : `${formatPrice(product.priceCents)} cada`}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                      <div
                        role="group"
                        aria-label={`Quantidade de ${product.name}, ${version}`}
                        className="flex items-center rounded-lg border border-input bg-card"
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Diminuir quantidade de ${product.name}`}
                          isDisabled={quantity <= 1}
                          onPress={() => change(product.id, quantity - 1)}
                        >
                          <MinusIcon aria-hidden />
                        </Button>
                        <span className="min-w-8 text-center font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Aumentar quantidade de ${product.name}`}
                          isDisabled={quantity >= MAX_QUANTITY}
                          onPress={() => change(product.id, quantity + 1)}
                        >
                          <PlusIcon aria-hidden />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Remover ${product.name}, ${version}`}
                        onPress={() => remove(product.id)}
                      >
                        <Trash2Icon aria-hidden />
                        <span className="hidden sm:inline">Remover</span>
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {lastRemoved && removedName && (
        <div className="flex items-center justify-between gap-3 border-t border-border bg-secondary px-5 py-2 text-sm">
          <span>{removedName} removido do carrinho.</span>
          <Button ref={undoRef} variant="outline" onPress={undoRemove}>
            Desfazer
          </Button>
        </div>
      )}

      {lines.length > 0 && (
        <SheetFooter className="gap-3 border-t border-border bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">Subtotal estimado</span>
            <span className="font-headline text-3xl tabular-nums">
              {formatPrice(subtotalCents)}
            </span>
          </div>
          {unpricedLines > 0 && (
            <p className="text-xs text-muted-foreground">
              {unpricedLines === 1
                ? "1 produto com preço a consultar não entra no subtotal."
                : `${unpricedLines} produtos com preço a consultar não entram no subtotal.`}
            </p>
          )}
          <LinkButton
            size="lg"
            className="w-full text-sm shadow-glow"
            href={whatsappUrl(storeConfig.whatsappNumber, message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsappLogo className="size-5" />
            Continuar no WhatsApp
          </LinkButton>
          <p className="text-xs text-muted-foreground">
            A mensagem abre pronta no WhatsApp com produtos, versões, quantidades e subtotal.
            Confira e envie para a Beco confirmar valores e disponibilidade.
          </p>
        </SheetFooter>
      )}
    </Sheet>
  );
}
