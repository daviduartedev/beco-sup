/**
 * PROTÓTIPO DESCARTÁVEL. Dados em memória para comparar layouts do cadastro e da lista
 * de produtos com variações. Nada aqui grava no banco. Apagar depois da decisão.
 */

export type Variant = {
  id: string;
  flavor: string;
  size: string;
  /** Centavos. `null` = "Consulte o preço". */
  priceCents: number | null;
  /** `null` = ainda não informado (bloqueia publicação). */
  stock: number | null;
  active: boolean;
  photo: string | null;
};

export type Status = "rascunho" | "publicado" | "oculto";

export type Draft = {
  id: string;
  name: string;
  brandId: string | null;
  categoryId: string | null;
  description: string;
  cover: string | null;
  gallery: string[];
  featured: boolean;
  status: Status;
  variants: Variant[];
  updatedAt: string;
};

export const brands = [
  { id: "growth", name: "Growth Supplements" },
  { id: "integralmedica", name: "Integralmedica" },
  { id: "max", name: "Max Titanium" },
  { id: "dux", name: "Dux Nutrition" },
];

export const categories = [
  { id: "proteinas", name: "Proteínas" },
  { id: "creatinas", name: "Creatinas" },
  { id: "pre-treinos", name: "Pré-treinos" },
];

export const photos = {
  whey: "/prototipo/whey-concentrado-900-chocolate.jpg",
  whey2: "/prototipo/whey-concentrado-900-chocolate-2.jpg",
  creatina: "/prototipo/creatina-monohidratada-300.jpg",
  creatina2: "/prototipo/creatina-monohidratada-300-2.jpg",
  pre: "/prototipo/pre-treino-citrico-200-limao.jpg",
};

export const photoLibrary = Object.values(photos);

let seq = 0;
export const newId = () => `v${++seq}-${Math.random().toString(36).slice(2, 6)}`;

export function blankVariant(partial: Partial<Variant> = {}): Variant {
  return { id: newId(), flavor: "", size: "", priceCents: null, stock: null, active: true, photo: null, ...partial };
}

export const sampleDraft: Draft = {
  id: "p1",
  name: "Whey Protein Concentrado",
  brandId: "growth",
  categoryId: "proteinas",
  description: "Proteína concentrada do soro do leite, 24 g de proteína por dose.",
  cover: photos.whey,
  gallery: [photos.whey2],
  featured: true,
  status: "rascunho",
  updatedAt: "2026-11-17T10:00:00Z",
  variants: [
    blankVariant({ flavor: "Chocolate", size: "900 g", priceCents: 12990, stock: 8, photo: photos.whey }),
    blankVariant({ flavor: "Chocolate", size: "1,8 kg", priceCents: 23990, stock: 2 }),
    blankVariant({ flavor: "Baunilha", size: "900 g", priceCents: 12990, stock: 0 }),
    blankVariant({ flavor: "Baunilha", size: "1,8 kg", priceCents: 23990, stock: null }),
    blankVariant({ flavor: "Morango", size: "900 g", priceCents: 12990, stock: 5, active: false }),
  ],
};

export const emptyDraft = (): Draft => ({
  id: "novo",
  name: "",
  brandId: null,
  categoryId: null,
  description: "",
  cover: null,
  gallery: [],
  featured: false,
  status: "rascunho",
  updatedAt: new Date().toISOString(),
  variants: [blankVariant()],
});

export const sampleProducts: Draft[] = ([
  { ...sampleDraft, status: "publicado" as Status },
  {
    id: "p2",
    name: "Creatina Monohidratada",
    brandId: "max",
    categoryId: "creatinas",
    description: "",
    cover: photos.creatina,
    gallery: [photos.creatina2],
    featured: false,
    status: "publicado",
    updatedAt: "2026-11-15T14:00:00Z",
    variants: [
      blankVariant({ size: "300 g", priceCents: 8990, stock: 14 }),
      blankVariant({ size: "150 g", priceCents: 4990, stock: 6 }),
    ],
  },
  {
    id: "p3",
    name: "Pré-treino Insane",
    brandId: "dux",
    categoryId: "pre-treinos",
    description: "",
    cover: photos.pre,
    gallery: [],
    featured: false,
    status: "publicado",
    updatedAt: "2026-11-12T09:00:00Z",
    variants: [
      blankVariant({ flavor: "Limão", size: "200 g", priceCents: 11990, stock: 0 }),
      blankVariant({ flavor: "Frutas vermelhas", size: "200 g", priceCents: 11990, stock: 0 }),
    ],
  },
  {
    id: "p4",
    name: "Whey Isolado Zero Lactose",
    brandId: "integralmedica",
    categoryId: "proteinas",
    description: "",
    cover: null,
    gallery: [],
    featured: false,
    status: "oculto",
    updatedAt: "2026-11-10T09:00:00Z",
    variants: [blankVariant({ flavor: "Cookies", size: "900 g", priceCents: null, stock: 3 })],
  },
] as Draft[]).map((product, index) => ({ ...product, id: `${product.id}-${index}` }));

// Regras puras que todas as variantes usam

export const brandName = (id: string | null) => brands.find((b) => b.id === id)?.name ?? "";
export const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "";

export const formatPrice = (cents: number | null) =>
  cents === null ? "Consulte o preço" : (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function parsePrice(text: string): number | null {
  const clean = text.replace(/[^\d,]/g, "").replace(",", ".");
  if (!clean) return null;
  const value = Math.round(Number(clean) * 100);
  return Number.isFinite(value) ? value : null;
}

export const priceInput = (cents: number | null) => (cents === null ? "" : (cents / 100).toFixed(2).replace(".", ","));

export function variantLabel(v: Pick<Variant, "flavor" | "size">) {
  return [v.flavor, v.size].filter(Boolean).join(" · ") || "Variação sem nome";
}

export function priceSummary(variants: Variant[]) {
  const prices = variants.filter((v) => v.active && v.priceCents !== null).map((v) => v.priceCents as number);
  if (prices.length === 0) return "Consulte o preço";
  const min = Math.min(...prices);
  return prices.every((p) => p === min) ? formatPrice(min) : `A partir de ${formatPrice(min)}`;
}

export function stockSummary(variants: Variant[]) {
  const active = variants.filter((v) => v.active);
  return {
    total: active.reduce((sum, v) => sum + (v.stock ?? 0), 0),
    zeroed: active.filter((v) => v.stock === 0).length,
    missing: active.filter((v) => v.stock === null).length,
    active: active.length,
    available: active.some((v) => (v.stock ?? 0) > 0),
  };
}

export function publishIssues(d: Draft): string[] {
  const issues: string[] = [];
  if (!d.name.trim()) issues.push("Informe o nome");
  if (!d.brandId) issues.push("Escolha a marca");
  if (!d.categoryId) issues.push("Escolha a categoria");
  if (!d.cover) issues.push("Envie a foto de capa");
  const active = d.variants.filter((v) => v.active);
  if (active.length === 0) issues.push("Ative ao menos uma variação");
  if (active.some((v) => v.stock === null)) issues.push("Preencha o estoque de todas as variações ativas");
  if (d.variants.length > 1 && d.variants.some((v) => !v.flavor.trim() && !v.size.trim()))
    issues.push("Dê sabor ou tamanho a cada variação");
  return issues;
}

export const statusLabel: Record<Status, string> = { rascunho: "Rascunho", publicado: "Publicado", oculto: "Oculto" };
