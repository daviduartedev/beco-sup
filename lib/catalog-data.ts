import "server-only";
import { connection } from "next/server";
import { readProducts } from "@/lib/product-data";
import { database } from "@/lib/db";
import { mediaUrl } from "@/lib/media";
import { cleanText, optionalText, type Category, type Product } from "@/lib/catalog";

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
      categories: categories.map((category) => ({ id: category.slug, name: cleanText(category.name) })),
      products: rows.filter((row) => row.cover_path).map((row) => ({
        id: row.id, slug: row.slug, name: cleanText(row.name), brand: cleanText(row.brand),
        category: row.category_slug, categoryName: cleanText(row.category_name),
        size: optionalText(row.size), flavor: optionalText(row.flavor), description: optionalText(row.description),
        priceCents: row.price_cents, available: row.availability === "disponivel",
        image: mediaUrl(row.cover_path!), images: row.images.map((image) => mediaUrl(image.path)),
      })),
    };
  } catch (error) {
    console.error("Falha ao ler o catálogo Neon", error instanceof Error ? error.name : "erro");
    return { categories: [], products: [], error: true };
  }
}
