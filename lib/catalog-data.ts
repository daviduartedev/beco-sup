import "server-only";
import { connection } from "next/server";
import { readProducts } from "@/lib/product-data";
import { database } from "@/lib/db";
import { mediaUrl } from "@/lib/media";
import type { Category, Product } from "@/lib/catalog";

export type StoreCatalog = { categories: Category[]; products: Product[]; error: boolean };

export async function getStoreCatalog(): Promise<StoreCatalog> {
  await connection();
  try {
    const sql = database();
    const [rows, categories] = await Promise.all([
      readProducts(null, true),
      sql`SELECT slug, name FROM public.categories ORDER BY position, name`,
    ]);
    return {
      error: false,
      categories: categories.map((category) => ({ id: category.slug, name: category.name })),
      products: rows.filter((row) => row.cover_path).map((row) => ({
        id: row.id, slug: row.slug, name: row.name, brand: row.brand,
        category: row.category_slug, categoryName: row.category_name,
        size: row.size, flavor: row.flavor, description: row.description,
        priceCents: row.price_cents, available: row.availability === "disponivel",
        image: mediaUrl(row.cover_path!), images: row.images.map((image) => mediaUrl(image.path)),
      })),
    };
  } catch (error) {
    console.error("Falha ao ler o catálogo Neon", error instanceof Error ? error.name : "erro");
    return { categories: [], products: [], error: true };
  }
}
