"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";

import { CartProvider } from "@/components/store/cart-provider";
import { CatalogProvider } from "@/components/store/catalog-context";
import { CartSheet } from "@/components/store/cart-sheet";
import { Catalog } from "@/components/store/catalog";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { StoreBanner } from "@/components/store/store-banner";
import { StoreBenefits } from "@/components/store/store-benefits";
import {
  ALL_CATEGORIES,
  cleanText,
  queryCatalog,
  isCategoryFilter,
  isSortOrder,
  type CatalogQuery,
  type Category,
  type CategoryFilter,
  type Product,
  type SortOrder,
} from "@/lib/catalog";

const PAGE_SIZE = 12;

function parsePage(value?: string | null) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

/** Mantém busca, categoria e ordenação na URL para que o link seja compartilhável. */
function writeUrl(query: CatalogQuery, push = false, page = 1) {
  const params = new URLSearchParams();
  if (query.search.trim()) params.set("busca", query.search.trim());
  if (query.category !== ALL_CATEGORIES) params.set("categoria", query.category);
  if (query.sort !== "destaques") params.set("ordem", query.sort);
  if (page > 1) params.set("pagina", String(page));
  const search = params.toString();
  const next = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
  if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history[push ? "pushState" : "replaceState"](null, "", next);
  }
}

function focusCatalog() {
  document.getElementById("catalogo")?.scrollIntoView({ block: "start" });
  document.getElementById("catalogo-titulo")?.focus({ preventScroll: true });
}

type StorefrontProps = {
  initial: CatalogQuery;
  initialPage?: string;
  categories: Category[];
  products: Product[];
  loadFailed: boolean;
};

export function Storefront({ initial, initialPage, categories, products, loadFailed }: StorefrontProps) {
  const [search, setSearch] = useState(initial.search);
  const [category, setCategory] = useState<CategoryFilter>(initial.category);
  const [sort, setSort] = useState<SortOrder>(initial.sort);
  const [requestedPage, setPage] = useState(parsePage(initialPage));
  function changeSearch(value: string) {
    setPage(1);
    setSearch(value);
  }
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(window.location.search);
      const nextCategory = params.get("categoria");
      const nextSort = params.get("ordem");
      setPage(parsePage(params.get("pagina")));
      setSearch(cleanText(params.get("busca")));
      setCategory(isCategoryFilter(nextCategory, categories) ? nextCategory : ALL_CATEGORIES);
      setSort(isSortOrder(nextSort) ? nextSort : "destaques");
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [categories]);

  function chooseCategory(next: CategoryFilter) {
    writeUrl({ search: "", category: next, sort }, true);
    changeSearch("");
    setCategory(next);
    focusCatalog();
  }

  const results = useMemo(
    () => queryCatalog(products, { search: deferredSearch, category, sort }),
    [products, deferredSearch, category, sort],
  );

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(requestedPage, pageCount);

  useEffect(() => {
    if (search !== deferredSearch || loadFailed) return;
    const timer = window.setTimeout(() => writeUrl({ search, category, sort }, false, page), 300);
    return () => window.clearTimeout(timer);
  }, [search, deferredSearch, category, sort, page, requestedPage, loadFailed]);

  return (
    <CatalogProvider categories={categories} products={products}>
    <CartProvider>
      <a
        href="#catalogo"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Ir para os produtos
      </a>
      <SiteHeader
        query={search}
        activeCategory={category}
        onQueryChange={changeSearch}
        onSearchSubmit={(value) => { changeSearch(value); focusCatalog(); }}
        onCategorySelect={chooseCategory}
      />
      <main className="flex-1">
        <StoreBanner />
        <StoreBenefits />
        <Catalog
          results={results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
          total={results.length}
          page={page}
          pageCount={pageCount}
          onPageChange={(next) => {
            writeUrl({ search, category, sort }, true, next);
            setPage(next);
            focusCatalog();
          }}
          loadFailed={loadFailed}
          search={search}
          category={category}
          sort={sort}
          isSearching={search !== deferredSearch}
          onSearchClear={() => changeSearch("")}
          onCategoryClear={() => { writeUrl({ search, category: ALL_CATEGORIES, sort }, true); setPage(1); setCategory(ALL_CATEGORIES); }}
          onSortChange={(next) => { writeUrl({ search, category, sort: next }, true); setPage(1); setSort(next); }}
          onReset={() => {
            writeUrl({ search: "", category: ALL_CATEGORIES, sort }, true);
            changeSearch("");
            setCategory(ALL_CATEGORIES);
          }}
        />
      </main>
      <SiteFooter
        onCategoryLink={chooseCategory}
      />
      <CartSheet />
    </CartProvider>
    </CatalogProvider>
  );
}
