"use client";

import { SearchXIcon, XIcon } from "lucide-react";
import { Label as AriaLabel, type Key } from "react-aria-components";

import { Button, LinkButton } from "@/components/ui/button";
import { storeConfig } from "@/lib/store-config";
import { whatsappUrl } from "@/lib/whatsapp";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductCard } from "@/components/store/product-card";
import { useCatalog } from "@/components/store/catalog-context";
import { ToastNotice } from "@/components/feedback/toast-notice";
import { ALL_CATEGORIES, isSortOrder, sortOptions, type CategoryFilter, type Product, type SortOrder } from "@/lib/catalog";

type CatalogProps = {
  results: Product[];
  loadFailed: boolean;
  search: string;
  category: CategoryFilter;
  sort: SortOrder;
  isSearching: boolean;
  onSearchClear: () => void;
  onCategoryClear: () => void;
  onSortChange: (sort: SortOrder) => void;
  onReset: () => void;
};

function resultText(count: number) {
  return count === 1 ? "1 produto" : count + " produtos";
}

export function Catalog({ results, loadFailed, search, category, sort, isSearching, onSearchClear, onCategoryClear, onSortChange, onReset }: CatalogProps) {
  const { categoryName } = useCatalog();
  const trimmed = search.trim();
  const hasFilters = trimmed !== "" || category !== ALL_CATEGORIES;

  return (
    <section id="catalogo" aria-labelledby="catalogo-titulo" aria-busy={isSearching} className="min-h-[50dvh] w-full scroll-mt-48 bg-background">
      {loadFailed && <ToastNotice kind="error" message="Não foi possível carregar o catálogo. Tente novamente em instantes." id="catalogo-indisponivel" />}
      <div className="mx-auto w-full max-w-shop px-gutter pt-7 pb-12 md:pt-10 md:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 id="catalogo-titulo" tabIndex={-1} className="font-headline text-2xl outline-none md:text-3xl">
              {category === ALL_CATEGORIES ? "Todos os produtos" : categoryName(category)}
            </h2>
            <p aria-live="polite" aria-atomic className="mt-2 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{resultText(results.length)}</span>
              {trimmed && <> para “{trimmed}”</>}
            </p>
          </div>

          <div className="flex max-w-full flex-wrap items-center gap-3">
            {hasFilters && <Button variant="ghost" onPress={onReset} className="px-0 text-sm underline underline-offset-4">Limpar busca e filtros</Button>}
            <Select selectedKey={sort} onSelectionChange={(key: Key | null) => { if (isSortOrder(key)) onSortChange(key); }} className="flex items-center gap-2">
              <AriaLabel className="sr-only text-sm font-normal text-muted-foreground sm:not-sr-only">Ordenar por</AriaLabel>
              <SelectTrigger className="w-40 border-border bg-card sm:w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => <SelectItem key={option.id} id={option.id}>{option.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {hasFilters && <div role="group" aria-label="Filtros aplicados" className="mt-4 flex flex-wrap gap-2">
          {trimmed && <Button variant="secondary" aria-label={`Remover busca por ${trimmed}`} onPress={onSearchClear} className="max-w-full whitespace-normal text-left"><span className="min-w-0 break-words">Busca: {trimmed}</span><XIcon aria-hidden className="size-4" /></Button>}
          {category !== ALL_CATEGORIES && <Button variant="secondary" aria-label={`Remover categoria ${categoryName(category)}`} onPress={onCategoryClear}><span>Categoria: {categoryName(category)}</span><XIcon aria-hidden className="size-4" /></Button>}
        </div>}

        {results.length ? (
          <ul aria-label="Produtos do catálogo" className="mt-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((product, index) => <li key={product.id} className="flex"><ProductCard product={product} eager={index < 3} /></li>)}
          </ul>
        ) : (
          <div className="mt-6 flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6 md:p-10">
            <span className="grid size-12 place-items-center rounded-lg bg-secondary"><SearchXIcon aria-hidden className="size-6" /></span>
            <h3 className="font-headline text-xl md:text-2xl">
              {loadFailed ? "Catálogo indisponível" : hasFilters ? "Nenhum produto encontrado" : "Catálogo em atualização"}
            </h3>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-base">
              {loadFailed
                ? "Não foi possível carregar os produtos agora. Recarregue a página em alguns instantes ou fale com a loja pelo WhatsApp."
                : trimmed
                  ? "Não achamos produtos para “" + trimmed + "”" + (category !== ALL_CATEGORIES ? " em " + categoryName(category) : "") + ". Confira a grafia, busque pela marca ou veja todas as categorias."
                  : category !== ALL_CATEGORIES
                    ? "Ainda não há produtos nesta categoria. Veja todas as categorias."
                    : "Estamos preparando os produtos do catálogo. Fale com a Beco para consultar opções e disponibilidade."}
            </p>
            {hasFilters && <Button size="lg" onPress={onReset}>Ver todos os produtos</Button>}
            {loadFailed && <Button size="lg" onPress={() => window.location.reload()}>Tentar novamente</Button>}
            {!hasFilters && <LinkButton variant="outline" href={whatsappUrl(storeConfig.whatsappNumber, "Olá, Beco! Quero consultar os suplementos disponíveis na loja.")} target="_blank" rel="noopener noreferrer">Consultar produtos no WhatsApp</LinkButton>}
          </div>
        )}
      </div>
    </section>
  );
}
