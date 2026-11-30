"use client";

import { createContext, use, useMemo, type ReactNode } from "react";

import type { Category, Product } from "@/lib/catalog";

type CatalogContextValue = {
  categories: Category[];
  products: Product[];
  findProduct: (id: string) => Product | undefined;
  categoryName: (id: string) => string;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({
  categories,
  products,
  children,
}: {
  categories: Category[];
  products: Product[];
  children: ReactNode;
}) {
  const value = useMemo<CatalogContextValue>(() => {
    const byId = new Map(products.map((product) => [product.id, product]));
    const names = new Map(categories.map((category) => [category.id, category.name]));
    return {
      categories,
      products,
      findProduct: (id) => byId.get(id),
      categoryName: (id) => names.get(id) ?? id,
    };
  }, [categories, products]);

  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog() {
  const context = use(CatalogContext);
  if (!context) throw new Error("useCatalog precisa estar dentro de CatalogProvider");
  return context;
}
