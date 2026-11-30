"use client";

/**
 * PROTÓTIPO DESCARTÁVEL. Três layouts da página de produto, alternáveis por `?variante=`.
 * A: duas colunas clássica, galeria à esquerda e compra à direita, barra fixa no celular.
 * B: tabela de sabores × tamanhos, com preço e estoque de todas as combinações à vista.
 * C: ficha de balcão em fundo preto, com o WhatsApp como ação principal.
 *
 * Regras aplicadas nas três (pesquisa Baymard e guias de página de produto):
 * opções em botões visíveis (nada de lista suspensa), estoque de cada variação à vista,
 * foto acompanha a variação, preço por 100 g para comparar tamanhos, compra alcançável com o polegar.
 */

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftIcon, CircleCheckIcon, CircleSlashIcon, MinusIcon, PlusIcon, ShoppingBagIcon, StoreIcon } from "lucide-react";
import { Radio, RadioGroup, Label as AriaLabel } from "react-aria-components";

import { CartProvider, useCart } from "@/components/store/cart-provider";
import { CartSheet } from "@/components/store/cart-sheet";
import { CatalogProvider } from "@/components/store/catalog-context";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { WhatsappLogo } from "@/components/store/whatsapp-logo";
import { StateDump } from "@/components/prototype/prototype-switcher";
import { Button, LinkButton } from "@/components/ui/button";
import type { Category, Product } from "@/lib/catalog";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";

import {
  findVariant,
  flavorsOf,
  formatPrice,
  orderMessage,
  pick,
  pricePer100g,
  priceRange,
  restockMessage,
  sizesOf,
  variantLabel,
  defaultVariant,
  type ProtoProduct,
  type ProtoVariant,
} from "./_prototipo-dados";

// ───────────────────────── Peças comuns ─────────────────────────

export function StoreShell({ categories, products, children }: { categories: Category[]; products: Product[]; children: React.ReactNode }) {
  return (
    <CatalogProvider categories={categories} products={products}>
      <CartProvider>
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter onCategoryLink={(c) => (window.location.href = `/?categoria=${c}#catalogo`)} />
        <CartSheet />
      </CartProvider>
    </CatalogProvider>
  );
}

/** Seleção de sabor e tamanho, refletida na URL (?sabor=&tamanho=) para o link compartilhado abrir na mesma versão. */
function useSelection(product: ProtoProduct, initial: { sabor?: string; tamanho?: string }) {
  const [current, setCurrent] = useState<ProtoVariant>(() => {
    const flavor = flavorsOf(product).find((f) => f.toLowerCase() === initial.sabor?.toLowerCase());
    const size = sizesOf(product).find((s) => s.toLowerCase().replace(/\s/g, "") === initial.tamanho?.toLowerCase().replace(/\s/g, ""));
    if (flavor || size) return pick(product, flavor ?? defaultVariant(product).flavor, size ?? defaultVariant(product).size);
    return defaultVariant(product);
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (current.flavor) params.set("sabor", current.flavor.toLowerCase());
    else params.delete("sabor");
    if (current.size && sizesOf(product).length > 1) params.set("tamanho", current.size.replace(/\s/g, "").toLowerCase());
    else params.delete("tamanho");
    window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params.toString()}`);
  }, [current, product]);

  return {
    current,
    setFlavor: (flavor: string) => setCurrent(pick(product, flavor, current.size)),
    setSize: (size: string) => setCurrent(pick(product, current.flavor, size)),
    setVariant: setCurrent,
  };
}

function useGallery(product: ProtoProduct, current: ProtoVariant) {
  const images = useMemo(() => {
    const list = [current.photo, product.image, ...product.images].filter((x): x is string => Boolean(x));
    return [...new Set(list)];
  }, [current.photo, product.image, product.images]);
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [current.photo]);
  return { images, active: images[active] ?? images[0], activeIndex: active, setActive };
}

function OptionGroup({
  label,
  value,
  options,
  onChange,
  hint,
  dark,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  hint: (option: string) => { exists: boolean; inStock: boolean };
  dark?: boolean;
}) {
  if (options.length === 0) return null;
  return (
    <RadioGroup value={value} onChange={onChange} className="flex flex-col gap-2.5" orientation="horizontal">
      <AriaLabel className="text-sm font-semibold">
        {label}: <span className="font-normal">{value}</span>
      </AriaLabel>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const { exists, inStock } = hint(option);
          return (
            <Radio
              key={option}
              value={option}
              className={({ isSelected, isFocusVisible }) =>
                [
                  "relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border-2 px-4 text-sm font-semibold transition-colors outline-none",
                  isSelected
                    ? dark
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-ink bg-ink text-primary"
                    : dark
                      ? "border-ink-foreground/25 hover:border-primary"
                      : "border-border bg-card hover:border-ink",
                  isFocusVisible ? "ring-3 ring-ring" : "",
                  !exists || !inStock ? "text-muted-foreground" : "",
                ].join(" ")
              }
            >
              <span className={!exists ? "line-through" : ""}>{option}</span>
              {exists && !inStock && <span className="text-xs font-normal">esgotado</span>}
            </Radio>
          );
        })}
      </div>
    </RadioGroup>
  );
}

function Availability({ variant }: { variant: ProtoVariant }) {
  return variant.stock > 0 ? (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
      <CircleCheckIcon aria-hidden className="size-4" /> Disponível
    </p>
  ) : (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-unavailable">
      <CircleSlashIcon aria-hidden className="size-4" /> Indisponível nesta versão
    </p>
  );
}

function Quantity({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div role="group" aria-label="Quantidade" className="flex h-12 items-center rounded-sm border-2 border-ink bg-card">
      <Button variant="ghost" size="icon" aria-label="Diminuir quantidade" isDisabled={value <= 1} onPress={() => onChange(value - 1)} className="h-full rounded-none">
        <MinusIcon className="size-4" />
      </Button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button variant="ghost" size="icon" aria-label="Aumentar quantidade" isDisabled={value >= 99} onPress={() => onChange(value + 1)} className="h-full rounded-none">
        <PlusIcon className="size-4" />
      </Button>
    </div>
  );
}

function BuyActions({ product, variant, quantity, stacked }: { product: ProtoProduct; variant: ProtoVariant; quantity: number; stacked?: boolean }) {
  const { add } = useCart();
  if (variant.stock === 0) {
    return (
      <LinkButton
        size="lg"
        variant="outline"
        className="h-12 w-full border-2 border-ink"
        href={whatsappUrl(storeConfig.whatsappNumber, restockMessage(product, variant))}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsappLogo className="size-4" /> Perguntar sobre reposição
      </LinkButton>
    );
  }
  return (
    <div className={stacked ? "flex flex-col gap-2" : "flex flex-1 flex-wrap gap-2"}>
      <Button size="lg" className="h-12 flex-1 uppercase tracking-[0.06em]" onPress={() => Array.from({ length: quantity }).forEach(() => add(product.id))}>
        <ShoppingBagIcon aria-hidden className="size-4" /> Adicionar ao carrinho
      </Button>
      <LinkButton
        size="lg"
        variant="outline"
        className="h-12 flex-1 border-2 border-ink"
        href={whatsappUrl(storeConfig.whatsappNumber, orderMessage(product, variant, quantity))}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsappLogo className="size-4" /> Pedir pelo WhatsApp
      </LinkButton>
    </div>
  );
}

function BackLink({ dark }: { dark?: boolean }) {
  return (
    <a href="/#catalogo" className={`inline-flex items-center gap-1.5 text-sm ${dark ? "text-ink-foreground/70 hover:text-ink-foreground" : "text-muted-foreground hover:text-foreground"}`}>
      <ArrowLeftIcon aria-hidden className="size-4" /> Voltar ao catálogo
    </a>
  );
}

function MobileBuy({ product, variant }: { product: ProtoProduct; variant: ProtoVariant }) {
  const { add } = useCart();
  const whatsapp = whatsappUrl(storeConfig.whatsappNumber, variant.stock ? orderMessage(product, variant, 1) : restockMessage(product, variant));
  if (variant.stock === 0) {
    return (
      <LinkButton size="lg" variant="outline" className="h-12 border-2 border-ink" href={whatsapp} target="_blank" rel="noopener noreferrer">
        <WhatsappLogo className="size-4" /> Perguntar reposição
      </LinkButton>
    );
  }
  return (
    <div className="flex gap-2">
      <LinkButton size="icon-lg" variant="outline" className="size-12 border-2 border-ink" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Pedir pelo WhatsApp">
        <WhatsappLogo className="size-5" />
      </LinkButton>
      <Button size="lg" className="h-12" onPress={() => add(product.id)}>
        <ShoppingBagIcon aria-hidden className="size-4" /> Adicionar
      </Button>
    </div>
  );
}

const hintFlavor = (p: ProtoProduct, size: string) => (flavor: string) => {
  const x = findVariant(p, flavor, size);
  const any = p.variants.some((y) => y.flavor === flavor && y.stock > 0);
  return { exists: true, inStock: x ? x.stock > 0 : any };
};
const hintSize = (p: ProtoProduct, flavor: string) => (size: string) => {
  const x = findVariant(p, flavor, size);
  return { exists: Boolean(x), inStock: (x?.stock ?? 0) > 0 };
};

type VariantProps = { product: ProtoProduct; initial: { sabor?: string; tamanho?: string } };

// ───────────────────────── Variante A ─────────────────────────

export function ProductA({ product, initial }: VariantProps) {
  const { current, setFlavor, setSize } = useSelection(product, initial);
  const gallery = useGallery(product, current);
  const [quantity, setQuantity] = useState(1);
  const per100 = pricePer100g(current);

  return (
    <div className="mx-auto max-w-store px-gutter pt-6 pb-32 md:pb-16">
      <BackLink />
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-lg bg-media">
            <img src={gallery.active} alt={`${product.name}, ${variantLabel(current)}`} className="aspect-square w-full object-cover" />
            <span className="absolute top-3 left-3 rounded-sm bg-ink px-2 py-1 text-xs font-bold text-primary">{product.categoryName}</span>
          </div>
          {gallery.images.length > 1 && (
            <div className="flex gap-2" role="group" aria-label="Fotos do produto">
              {gallery.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => gallery.setActive(i)}
                  aria-label={`Ver foto ${i + 1} de ${gallery.images.length}`}
                  aria-pressed={gallery.activeIndex === i}
                  className={`size-20 overflow-hidden rounded-md border-2 bg-media outline-none focus-visible:ring-3 focus-visible:ring-ring ${gallery.activeIndex === i ? "border-ink" : "border-transparent"}`}
                >
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">{product.brand}</p>
            <h1 className="mt-1 font-headline text-4xl md:text-5xl">{product.name}</h1>
          </div>

          <div className="flex flex-col gap-1">
            <p className="font-headline text-4xl tabular-nums">{formatPrice(current.priceCents)}</p>
            {per100 && <p className="text-sm text-muted-foreground">{per100}</p>}
            <div className="mt-2">
              <Availability variant={current} />
            </div>
          </div>

          <OptionGroup label="Sabor" value={current.flavor} options={flavorsOf(product)} onChange={setFlavor} hint={hintFlavor(product, current.size)} />
          <OptionGroup label="Tamanho" value={current.size} options={sizesOf(product)} onChange={setSize} hint={hintSize(product, current.flavor)} />

          <div className="hidden flex-wrap gap-2 md:flex">
            {current.stock > 0 && <Quantity value={quantity} onChange={setQuantity} />}
            <BuyActions product={product} variant={current} quantity={quantity} />
          </div>

          <p className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm">
            <StoreIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            Retirada na loja ou entrega: combine pelo WhatsApp ao enviar o pedido.
          </p>

          {product.description && (
            <section>
              <h2 className="font-headline text-2xl">Sobre o produto</h2>
              <p className="mt-2 max-w-prose text-muted-foreground">{product.description}</p>
            </section>
          )}

          <section>
            <h2 className="font-headline text-2xl">Detalhes</h2>
            <dl className="mt-2 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">Marca</dt>
              <dd>{product.brand}</dd>
              <dt className="text-muted-foreground">Categoria</dt>
              <dd>{product.categoryName}</dd>
              {flavorsOf(product).length > 0 && (
                <>
                  <dt className="text-muted-foreground">Sabores</dt>
                  <dd>{flavorsOf(product).join(", ")}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Tamanhos</dt>
              <dd>{sizesOf(product).join(", ")}</dd>
            </dl>
          </section>
        </div>
      </div>

      {/* Barra fixa no celular: preço e ação sempre ao alcance do polegar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-2 border-ink bg-card p-3 md:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{variantLabel(current)}</p>
          <p className="font-headline text-xl tabular-nums">{formatPrice(current.priceCents)}</p>
        </div>
        <div className="flex flex-1 justify-end">
          <MobileBuy product={product} variant={current} />
        </div>
      </div>
      <StateDump value={{ selecionada: current, quantidade: quantity }} />
    </div>
  );
}

// ───────────────────────── Variante B ─────────────────────────

export function ProductB({ product, initial }: VariantProps) {
  const { current, setVariant } = useSelection(product, initial);
  const gallery = useGallery(product, current);
  const [quantity, setQuantity] = useState(1);
  const flavors = flavorsOf(product).length ? flavorsOf(product) : [""];
  const sizes = sizesOf(product).length ? sizesOf(product) : [""];

  return (
    <div>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-store items-center gap-6 px-gutter py-8 md:grid-cols-[minmax(0,1fr)_22rem] md:py-12">
          <div>
            <BackLink />
            <p className="mt-6 text-sm font-semibold">
              {product.brand} · {product.categoryName}
            </p>
            <h1 className="mt-1 font-headline text-5xl md:text-6xl">{product.name}</h1>
            <p className="mt-3 text-lg">{priceRange(product)}</p>
            {product.description && <p className="mt-3 max-w-prose">{product.description}</p>}
          </div>
          <div className="overflow-hidden rounded-lg border-4 border-ink bg-media">
            <img src={gallery.active} alt={`${product.name}, ${variantLabel(current)}`} className="aspect-square w-full object-cover" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-store px-gutter py-10">
        <h2 className="font-headline text-3xl">Escolha a versão</h2>
        <p className="mt-1 text-sm text-muted-foreground">Toque numa combinação para ver a foto e pedir. Preço e estoque de todas aparecem aqui.</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[30rem] border-collapse text-left">
            <thead>
              <tr>
                <th className="p-2 text-sm font-semibold text-muted-foreground">{flavors[0] ? "Sabor" : ""}</th>
                {sizes.map((s) => (
                  <th key={s} className="p-2 text-sm font-semibold">
                    {s || "Versão única"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {flavors.map((f) => (
                <tr key={f} className="border-t border-border">
                  <th scope="row" className="p-2 font-semibold">
                    {f || product.name}
                  </th>
                  {sizes.map((s) => {
                    const x = findVariant(product, f, s);
                    if (!x)
                      return (
                        <td key={s} className="p-2 text-sm text-muted-foreground">
                          Não vendemos
                        </td>
                      );
                    const selected = x.id === current.id;
                    return (
                      <td key={s} className="p-1.5">
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setVariant(x)}
                          className={`flex w-full flex-col items-start gap-0.5 rounded-sm border-2 p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring ${
                            selected ? "border-ink bg-ink text-ink-foreground" : x.stock ? "border-border bg-card hover:border-ink" : "border-dashed border-border bg-muted"
                          }`}
                        >
                          <span className="font-headline text-xl tabular-nums">{formatPrice(x.priceCents)}</span>
                          <span className={`text-xs font-semibold ${x.stock ? (selected ? "text-primary" : "text-success") : "text-unavailable"}`}>
                            {x.stock ? "Disponível" : "Esgotado"}
                          </span>
                          {pricePer100g(x) && <span className={`text-xs ${selected ? "text-ink-foreground/70" : "text-muted-foreground"}`}>{pricePer100g(x)}</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sticky bottom-0 z-30 mt-6 flex flex-col gap-3 border-2 border-ink bg-card p-4 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">Selecionado</p>
            <p className="font-semibold">
              {product.name}, {variantLabel(current) || "versão única"}
            </p>
            <p className="font-headline text-2xl tabular-nums">{formatPrice(current.priceCents === null ? null : current.priceCents * quantity)}</p>
          </div>
          <div className="flex flex-wrap gap-2 md:w-[30rem]">
            {current.stock > 0 && <Quantity value={quantity} onChange={setQuantity} />}
            <BuyActions product={product} variant={current} quantity={quantity} />
          </div>
        </div>
        <StateDump value={{ selecionada: current, quantidade: quantity }} />
      </section>
    </div>
  );
}

// ───────────────────────── Variante C ─────────────────────────

export function ProductC({ product, initial }: VariantProps) {
  const { current, setFlavor, setSize } = useSelection(product, initial);
  const gallery = useGallery(product, current);
  const per100 = pricePer100g(current);

  return (
    <div className="theme-ink bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-store gap-8 px-gutter py-6 md:py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12">
        <div>
          <BackLink dark />
          <div className="mt-4 grid gap-2 sm:grid-cols-[5rem_1fr]">
            <div className="order-2 flex gap-2 sm:order-1 sm:flex-col">
              {gallery.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => gallery.setActive(i)}
                  aria-label={`Ver foto ${i + 1} de ${gallery.images.length}`}
                  aria-pressed={gallery.activeIndex === i}
                  className={`size-16 overflow-hidden rounded-sm border-2 sm:size-20 ${gallery.activeIndex === i ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
            <img src={gallery.active} alt={`${product.name}, ${variantLabel(current)}`} className="order-1 aspect-[4/5] w-full rounded-sm object-cover sm:order-2" />
          </div>
        </div>

        <aside className="flex flex-col gap-6 lg:pt-10">
          <div>
            <h1 className="font-headline text-4xl text-primary md:text-5xl">{product.name}</h1>
            <p className="mt-1 text-ink-foreground/70">{product.brand}</p>
          </div>

          <dl className="flex flex-col gap-2 border-y border-ink-foreground/20 py-4 text-sm">
            {[
              ["Categoria", product.categoryName],
              ["Versão", variantLabel(current) || "Única"],
              ["Estoque", current.stock > 0 ? "Disponível na loja" : "Esgotado"],
            ].map(([k, value]) => (
              <div key={k} className="flex items-baseline gap-2">
                <dt className="text-ink-foreground/60">{k}</dt>
                <span aria-hidden className="flex-1 border-b border-dotted border-ink-foreground/30" />
                <dd className={k === "Estoque" ? (current.stock > 0 ? "font-semibold text-primary" : "font-semibold text-unavailable") : "font-semibold"}>{value}</dd>
              </div>
            ))}
          </dl>

          <OptionGroup dark label="Sabor" value={current.flavor} options={flavorsOf(product)} onChange={setFlavor} hint={hintFlavor(product, current.size)} />
          <OptionGroup dark label="Tamanho" value={current.size} options={sizesOf(product)} onChange={setSize} hint={hintSize(product, current.flavor)} />

          <div>
            <p className="font-headline text-5xl text-primary tabular-nums">{formatPrice(current.priceCents)}</p>
            {per100 && <p className="mt-1 text-sm text-ink-foreground/60">{per100}</p>}
          </div>

          {current.stock > 0 ? (
            <div className="flex flex-col gap-2">
              <LinkButton
                size="lg"
                className="h-14 text-base"
                href={whatsappUrl(storeConfig.whatsappNumber, orderMessage(product, current, 1))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappLogo className="size-5" /> Pedir este pelo WhatsApp
              </LinkButton>
              <CartLink product={product} />
            </div>
          ) : (
            <LinkButton
              size="lg"
              className="h-14 text-base"
              href={whatsappUrl(storeConfig.whatsappNumber, restockMessage(product, current))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsappLogo className="size-5" /> Perguntar sobre reposição
            </LinkButton>
          )}

          {product.description && <p className="text-sm text-ink-foreground/80">{product.description}</p>}
          <p className="text-xs text-ink-foreground/60">Retirada na loja ou entrega: combine pelo WhatsApp ao enviar o pedido.</p>
        </aside>
      </div>
      <div className="mx-auto max-w-store px-gutter">
        <StateDump value={{ selecionada: current }} />
      </div>
    </div>
  );
}

function CartLink({ product }: { product: ProtoProduct }) {
  const { add } = useCart();
  return (
    <Button variant="outline" size="lg" className="h-12 border-ink-foreground/30 bg-transparent text-ink-foreground hover:bg-ink-foreground/10" onPress={() => add(product.id)}>
      <ShoppingBagIcon aria-hidden className="size-4" /> Juntar a outros itens no carrinho
    </Button>
  );
}
