import "server-only";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getAuth } from "@/lib/auth";
import { database } from "@/lib/db";
import { optionalText } from "@/lib/catalog";
import { readProducts, type ProductRow } from "@/lib/product-data";
import type { AdminCategory, AdminProduct, Availability } from "@/lib/admin-types";

export { statusLabel } from "@/lib/admin-types";
export type { AdminCategory, AdminProduct, Availability, ProductStatus } from "@/lib/admin-types";

export async function currentAdmin() {
  await cookies();
  const { data: session, error } = await getAuth().getSession();
  if (error) throw new Error("Não foi possível verificar a sessão. Tente novamente.");
  if (!session?.user) return null;
  const sql = database();
  const rows = await sql`SELECT user_id FROM public.admins WHERE user_id = ${session.user.id}`;
  return rows.length ? session.user : null;
}

export async function requireAdmin() {
  const user = await currentAdmin();
  if (!user) redirect("/painel/entrar?erro=sem-acesso");
  return { sql: database(), user };
}

function toAdminProduct(row: ProductRow): AdminProduct {
  return {
    id: row.id, slug: row.slug, name: row.name, brand: row.brand,
    categoryId: row.category_id, categoryName: row.category_name,
    size: optionalText(row.size), flavor: optionalText(row.flavor), description: optionalText(row.description),
    priceCents: row.price_cents, availability: row.availability, status: row.status,
    coverPath: row.cover_path, images: row.images, updatedAt: row.updated_at,
  };
}

export async function listAdminProducts() {
  await requireAdmin();
  return (await readProducts()).map(toAdminProduct).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getAdminProduct(id: string) {
  await requireAdmin();
  const [row] = await readProducts(id);
  return row ? toAdminProduct(row) : null;
}

export async function listAdminCategories(): Promise<AdminCategory[]> {
  const { sql } = await requireAdmin();
  return await sql`
    SELECT c.id, c.slug, c.name, c.position, count(p.id)::integer AS "productCount"
    FROM public.categories c LEFT JOIN public.products p ON p.category_id = c.id
    GROUP BY c.id ORDER BY c.position, c.name
  ` as AdminCategory[];
}

export function missingForPublish(product: {
  name: string; brand: string; categoryId: string | null;
  coverPath: string | null; availability: Availability | null;
}) {
  const missing: string[] = [];
  if (!product.name.trim()) missing.push("nome");
  if (!product.brand.trim()) missing.push("marca");
  if (!product.categoryId) missing.push("categoria");
  if (!product.coverPath) missing.push("foto de capa");
  if (!product.availability) missing.push("disponibilidade");
  return missing;
}
