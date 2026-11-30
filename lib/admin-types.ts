/** Tipos e rótulos do painel, compartilhados entre servidor e cliente. */

export type ProductStatus = "rascunho" | "publicado" | "oculto";
export type Availability = "disponivel" | "indisponivel";

export type AdminCategory = { id: string; slug: string; name: string; position: number; productCount: number };

export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  size: string | null;
  flavor: string | null;
  description: string | null;
  priceCents: number | null;
  availability: Availability | null;
  status: ProductStatus;
  coverPath: string | null;
  images: { id: string; path: string }[];
  updatedAt: string;
};

export const statusLabel: Record<ProductStatus, string> = {
  rascunho: "Rascunho",
  publicado: "Publicado",
  oculto: "Oculto",
};
