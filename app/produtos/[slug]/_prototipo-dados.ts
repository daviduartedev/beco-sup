/**
 * PROTÓTIPO DESCARTÁVEL. Variações (sabor × tamanho) simuladas por cima dos produtos reais do seed,
 * enquanto o banco ainda não tem a tabela product_variants. Apagar depois da escolha do layout.
 */

import type { Product } from "@/lib/catalog";

export type ProtoVariant = {
  id: string;
  flavor: string;
  size: string;
  priceCents: number | null;
  stock: number;
  photo: string | null;
};

export type ProtoProduct = Product & { variants: ProtoVariant[] };

const v = (flavor: string, size: string, priceCents: number | null, stock: number, photo: string | null = null): ProtoVariant => ({
  id: `${flavor}|${size}`,
  flavor,
  size,
  priceCents,
  stock,
  photo,
});

/** Por slug real do seed. Produto sem entrada vira uma variação única com os dados do banco. */
const stub: Record<string, ProtoVariant[]> = {
  "whey-concentrado-900-chocolate": [
    v("Chocolate", "900 g", 12990, 8),
    v("Chocolate", "1,8 kg", 23990, 2, "/prototipo/whey-concentrado-900-chocolate-2.jpg"),
    v("Baunilha", "900 g", 12990, 0),
    v("Baunilha", "1,8 kg", 23990, 4),
    v("Morango", "900 g", 12990, 5),
  ],
  "creatina-monohidratada-300": [
    v("", "150 g", 4990, 6),
    v("", "300 g", 7990, 14),
  ],
  "pre-treino-citrico-200-limao": [
    v("Limão", "200 g", 8990, 0),
    v("Frutas vermelhas", "200 g", 8990, 0),
  ],
};

export function withVariants(product: Product): ProtoProduct {
  const variants = stub[product.slug] ?? [
    v(product.flavor ?? "", product.size ?? "", product.priceCents, product.available ? 1 : 0, product.image),
  ];
  return { ...product, variants };
}

// Regras puras usadas por todas as variantes de layout

export const unique = (values: string[]) => [...new Set(values)];
export const flavorsOf = (p: ProtoProduct) => unique(p.variants.map((x) => x.flavor)).filter(Boolean);
export const sizesOf = (p: ProtoProduct) => unique(p.variants.map((x) => x.size)).filter(Boolean);

export function findVariant(p: ProtoProduct, flavor: string, size: string) {
  return p.variants.find((x) => x.flavor === flavor && x.size === size);
}

/** Primeira variação com estoque, ou a primeira de todas. */
export function defaultVariant(p: ProtoProduct) {
  return p.variants.find((x) => x.stock > 0) ?? p.variants[0];
}

/** Ao trocar um eixo, mantém o outro se a combinação existir; se não, pega a melhor combinação disponível. */
export function pick(p: ProtoProduct, flavor: string, size: string) {
  return (
    findVariant(p, flavor, size) ??
    p.variants.filter((x) => x.flavor === flavor).sort((a, b) => b.stock - a.stock)[0] ??
    p.variants.filter((x) => x.size === size).sort((a, b) => b.stock - a.stock)[0] ??
    defaultVariant(p)
  );
}

export function variantLabel(x: Pick<ProtoVariant, "flavor" | "size">) {
  return [x.flavor, x.size].filter(Boolean).join(", ");
}

export const formatPrice = (cents: number | null) =>
  cents === null ? "Consulte o preço" : (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** "900 g" → 900, "1,8 kg" → 1800. Outros formatos (cápsulas, ml) ficam sem preço por 100 g. */
export function gramsOf(size: string) {
  const match = size.trim().toLowerCase().match(/^([\d.,]+)\s*(kg|g)$/);
  if (!match) return null;
  const value = Number(match[1].replace(".", "").replace(",", "."));
  return match[2] === "kg" ? value * 1000 : value;
}

export function pricePer100g(x: ProtoVariant) {
  const grams = gramsOf(x.size);
  if (!grams || x.priceCents === null) return null;
  return `${formatPrice(Math.round((x.priceCents / grams) * 100))} a cada 100 g`;
}

export function priceRange(p: ProtoProduct) {
  const prices = p.variants.map((x) => x.priceCents).filter((x): x is number => x !== null);
  if (!prices.length) return "Consulte o preço";
  const min = Math.min(...prices);
  return prices.every((x) => x === min) ? formatPrice(min) : `A partir de ${formatPrice(min)}`;
}

export function orderMessage(p: ProtoProduct, x: ProtoVariant, quantity: number) {
  return [
    "Olá, Beco! Tenho interesse em:",
    "",
    `• ${quantity} x ${p.name} ${p.brand} (${variantLabel(x) || "versão única"}): ${formatPrice(x.priceCents === null ? null : x.priceCents * quantity)}`,
    "",
    "Podem confirmar a disponibilidade?",
  ].join("\n");
}

export function restockMessage(p: ProtoProduct, x: ProtoVariant) {
  return [
    "Olá, Beco! Este produto aparece como indisponível no catálogo:",
    "",
    `• ${p.name} ${p.brand} (${variantLabel(x) || "versão única"})`,
    "",
    "Têm previsão de reposição?",
  ].join("\n");
}
