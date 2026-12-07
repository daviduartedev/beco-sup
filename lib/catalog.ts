/**
 * Tipos e regras puras do catálogo público (busca, filtro, ordenação e formatação).
 * Os dados vêm do Neon em lib/catalog-data.ts.
 */

export type Category = { id: string; name: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  /** Slug da categoria. */
  category: string;
  categoryName: string;
  size: string | null;
  flavor: string | null;
  description: string | null;
  /** Preço em centavos. `null` quando a loja não informou o valor. */
  priceCents: number | null;
  available: boolean;
  image: string;
  images: string[];
};

export type SortOrder = "destaques" | "menor-preco" | "maior-preco" | "nome";

export const ALL_CATEGORIES = "todos";
export type CategoryFilter = string;

export const sortOptions: { id: SortOrder; name: string }[] = [
  { id: "destaques", name: "Destaques" },
  { id: "menor-preco", name: "Menor preço" },
  { id: "maior-preco", name: "Maior preço" },
  { id: "nome", name: "Nome de A a Z" },
];

export function isCategoryFilter(value: unknown, categories: Category[]): value is CategoryFilter {
  return value === ALL_CATEGORIES || categories.some((category) => category.id === value);
}

export function isSortOrder(value: unknown): value is SortOrder {
  return sortOptions.some((option) => option.id === value);
}

/** Texto vazio no lugar de null, undefined ou da palavra "null" vinda da URL ou do banco. */
export function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value.trim();
  return /^(null|undefined)$/i.test(text) ? "" : text;
}

/** Como cleanText, mas devolve null para campos opcionais. */
export function optionalText(value: unknown): string | null {
  return cleanText(value) || null;
}

/** Tamanho e sabor que identificam a versão do produto. */
export function versionLabel(product: Pick<Product, "size" | "flavor">) {
  return [product.size, product.flavor].map(cleanText).filter(Boolean).join(" · ");
}

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatPrice(cents: number) {
  return money.format(cents / 100);
}

/** Converte "129,90", "R$ 1.299,90" ou "129.9" em centavos. Vazio vira null. */
export function parsePrice(input: string): number | null | "invalido" {
  const clean = input.replace(/[R$\s]/g, "");
  if (!clean) return null;
  const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return "invalido";
  return Math.round(Number(normalized) * 100);
}

export function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

export function slugify(value: string) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type CatalogQuery = {
  search: string;
  category: CategoryFilter;
  sort: SortOrder;
};

export function queryCatalog(list: Product[], query: CatalogQuery) {
  const terms = normalizeText(query.search).split(/\s+/).filter(Boolean);

  const result = list.filter((product) => {
    if (query.category !== ALL_CATEGORIES && product.category !== query.category) {
      return false;
    }
    const haystack = normalizeText(
      [product.name, product.brand, product.size, product.flavor, product.categoryName]
        .filter(Boolean)
        .join(" "),
    );
    return terms.every((term) => haystack.includes(term));
  });

  switch (query.sort) {
    case "menor-preco":
      return result.sort((a, b) => (a.priceCents ?? Infinity) - (b.priceCents ?? Infinity));
    case "maior-preco":
      return result.sort((a, b) => (b.priceCents ?? -Infinity) - (a.priceCents ?? -Infinity));
    case "nome":
      return result.sort(
        (a, b) =>
          a.name.localeCompare(b.name, "pt-BR") ||
          versionLabel(a).localeCompare(versionLabel(b), "pt-BR"),
      );
    default:
      return result;
  }
}
