"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { ChevronLeftIcon, ChevronRightIcon, HeadphonesIcon, LayoutGridIcon, SearchIcon, ShoppingBagIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { itemsText, useCart } from "@/components/store/cart-provider";
import { useCatalog } from "@/components/store/catalog-context";
import { ALL_CATEGORIES, type CategoryFilter } from "@/lib/catalog";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { useSearchShortcut } from "@/lib/use-search-shortcut";

type Props = {
  query?: string;
  activeCategory?: CategoryFilter;
  onQueryChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  onCategorySelect?: (category: CategoryFilter) => void;
};

const contact = whatsappUrl(storeConfig.whatsappNumber, "Olá, Beco! Vim pelo site e quero tirar uma dúvida.");
const actionClass = "flex min-h-control min-w-control items-center justify-center gap-2 rounded-lg px-2 text-sm outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring";

export function SiteHeader({ query, activeCategory, onQueryChange, onSearchSubmit, onCategorySelect }: Props) {
  useSearchShortcut("busca-loja");
  const { itemCount, setOpen } = useCart();
  const { categories } = useCatalog();
  const [localQuery, setLocalQuery] = useState("");
  const value = query ?? localQuery;
  const navigation = [{ id: ALL_CATEGORIES, name: "Todos os produtos" }, ...categories];

  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const track = rail.current!;
    function measure() {
      const left = track.scrollLeft > 1;
      const right = track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
      setEdges((prev) => prev.left === left && prev.right === right ? prev : { left, right });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(track.firstElementChild!);
    track.addEventListener("scroll", measure);
    const active = track.querySelector<HTMLElement>('[aria-current="page"]');
    if (active) track.scrollLeft = active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2;
    measure();
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, [activeCategory, categories]);

  function scrollCategories(direction: number) {
    const track = rail.current!;
    track.scrollBy({
      left: direction * (track.clientWidth - 112),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function change(next: string) {
    setLocalQuery(next);
    onQueryChange?.(next);
  }

  function search(event: FormEvent<HTMLFormElement>) {
    if (!onSearchSubmit) return;
    event.preventDefault();
    onSearchSubmit(value);
  }

  function category(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (!onCategorySelect || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onCategorySelect(id);
  }

  return (
    <>
      <div className="theme-ink bg-ink px-gutter py-2 text-center text-xs font-medium">
        Suplementos para acompanhar a sua rotina.
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-card text-card-foreground shadow-bar">
        <div className="mx-auto hidden max-w-shop items-center justify-end gap-6 px-gutter pt-2 text-xs text-muted-foreground md:flex">
          <a href={storeConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="rounded-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">Acompanhe a Beco no Instagram</a>
          <a href={contact} target="_blank" rel="noopener noreferrer" className="rounded-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">Tire suas dúvidas</a>
        </div>

        <div className="mx-auto grid max-w-shop grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 px-gutter py-3 md:flex md:gap-6 md:py-5">
          <a href="/" aria-label="Beco Suplementos, página inicial" className="flex min-h-control shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring">
            <img src="/brand/beco-logo.png" alt="" width={64} height={64} className="size-12 rounded-md md:size-16" />
            <span className="flex flex-col leading-none">
              <span className="font-headline text-xl md:text-3xl">Beco.</span>
              <span className="mt-1 text-[0.65rem] font-semibold tracking-[0.1em] text-muted-foreground md:text-xs">SUPLEMENTOS</span>
            </span>
          </a>

          <form action="/" method="get" role="search" aria-label="Busca no catálogo" onSubmit={search} className="relative order-last col-span-2 mt-3 min-w-0 w-full md:order-none md:mx-auto md:mt-0 md:max-w-xl md:flex-1">
            <label htmlFor="busca-loja" className="sr-only">Buscar produto, marca ou sabor</label>
            <input id="busca-loja" name="busca" type="search" aria-keyshortcuts="/" title="Buscar produtos (atalho /)" value={value} onChange={(event) => change(event.target.value)} placeholder="O que você está buscando?" className="h-12 w-full rounded-lg border border-transparent bg-background pr-24 pl-4 text-base outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/15 [&::-webkit-search-cancel-button]:hidden" />
            {value && <Button type="button" variant="ghost" size="icon-lg" aria-label="Limpar busca" onPress={() => { change(""); document.getElementById("busca-loja")?.focus(); }} className="absolute top-0.5 right-12"><XIcon aria-hidden className="size-4" /></Button>}
            <Button type="submit" variant="ghost" size="icon-lg" aria-label="Buscar produtos" className="absolute top-0.5 right-0.5"><SearchIcon aria-hidden className="size-5" /></Button>
          </form>

          <div className="flex shrink-0 items-center justify-end gap-1 md:order-3 md:gap-3">
            <a href={contact} target="_blank" rel="noopener noreferrer" aria-label="Atendimento da Beco no WhatsApp" className={actionClass + " hidden lg:flex"}>
              <HeadphonesIcon aria-hidden className="size-5" />
              <span className="hidden xl:inline">Atendimento</span>
            </a>
            <Button variant="ghost" aria-label={"Abrir carrinho, " + itemsText(itemCount)} onPress={() => setOpen(true)} className="relative min-w-12 px-2 md:px-3">
              <ShoppingBagIcon aria-hidden className="size-6" />
              <span className="hidden xl:inline">Carrinho</span>
              <span aria-hidden className="grid min-h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-primary-foreground tabular-nums">{itemCount}</span>
            </Button>
          </div>
        </div>

        <nav aria-label="Categorias de produtos" className="border-t border-border/60">
          <div className="mx-auto max-w-shop px-gutter">
            <div className="relative">
              <div ref={rail} className="relative scroll-px-14 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex w-max min-w-full gap-1 md:justify-between">
                  {navigation.map((item, index) => (
                    <a key={item.id} href={item.id === ALL_CATEGORIES ? "/#catalogo" : "/?categoria=" + encodeURIComponent(item.id) + "#catalogo"} onClick={(event) => category(event, item.id)} aria-current={activeCategory === item.id ? "page" : undefined} className="flex min-h-12 shrink-0 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-medium max-w-[calc(100vw-9rem)] text-center leading-tight sm:max-w-none outline-none hover:border-primary hover:text-foreground focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring aria-[current=page]:border-primary aria-[current=page]:font-semibold">
                      {index === 0 && <LayoutGridIcon aria-hidden className="size-4" />}
                      {item.name}
                    </a>
                  ))}
                </div>
              </div>
              {(["left", "right"] as const).map((side) => {
                const back = side === "left";
                const Icon = back ? ChevronLeftIcon : ChevronRightIcon;
                return (
                  <div key={side} hidden={!edges[side]} className={`pointer-events-none absolute inset-y-0 flex w-16 items-center from-card from-60% to-transparent ${back ? "left-0 bg-linear-to-r" : "right-0 justify-end bg-linear-to-l"}`}>
                    <button type="button" aria-label={back ? "Categorias anteriores" : "Próximas categorias"} onClick={() => scrollCategories(back ? -1 : 1)} className="group pointer-events-auto grid size-11 cursor-pointer place-items-center rounded-lg focus-visible:ring-3 focus-visible:ring-ring">
                      <Icon aria-hidden className="size-8 rounded-lg border border-border bg-card p-1.5 shadow-sm group-hover:border-primary group-hover:bg-primary" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </nav>
      </header>
      <div className="bg-primary px-gutter py-2.5 text-center text-xs font-semibold text-primary-foreground sm:text-sm">
        Monte seu carrinho e confirme o pedido pelo WhatsApp.
      </div>
    </>
  );
}
