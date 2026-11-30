import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetails } from "@/components/store/product-details";
import { getStoreCatalog } from "@/lib/catalog-data";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getStoreCatalog();
  const product = catalog.products.find((p) => p.slug === slug);
  if (!product) return { title: "Produto indisponível | Beco Suplementos", robots: { index: false } };
  return {
    title: `${product.name} ${product.brand} | Beco Suplementos`,
    description: product.description ?? `${product.name} da ${product.brand} no catálogo da Beco Suplementos.`,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const catalog = await getStoreCatalog();
  if (catalog.error) throw new Error("Não foi possível carregar o produto. Tente novamente.");
  const product = catalog.products.find((item) => item.slug === slug);
  if (!product) notFound();

  return <ProductDetails key={product.id} product={product} categories={catalog.categories} products={catalog.products} />;
}
