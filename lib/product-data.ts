import "server-only";
import { database } from "@/lib/db";
import type { Availability, ProductStatus } from "@/lib/admin-types";

export type ProductRow = {
  id: string; slug: string; name: string; brand: string; category_id: string;
  category_name: string; category_slug: string;
  size: string | null; flavor: string | null; description: string | null;
  price_cents: number | null; availability: Availability | null; status: ProductStatus;
  cover_path: string | null; updated_at: string; images: { id: string; path: string }[];
};

export async function readProducts(id: string | null = null, publicOnly = false) {
  const sql = database();
  return await sql`
    SELECT p.id, p.slug, p.name, p.brand, p.category_id, p.size, p.flavor,
      p.description, p.price_cents, p.availability, p.status, p.cover_path, p.updated_at::text AS updated_at,
      c.name AS category_name, c.slug AS category_slug,
      COALESCE((
        SELECT json_agg(json_build_object('id', i.id, 'path', i.path) ORDER BY i.position, i.created_at)
        FROM public.product_images i WHERE i.product_id = p.id
      ), '[]'::json) AS images
    FROM public.products p
    JOIN public.categories c ON c.id = p.category_id
    WHERE (${id}::uuid IS NULL OR p.id = ${id}::uuid)
      AND (NOT ${publicOnly}::boolean OR p.status = 'publicado')
    ORDER BY p.position, p.created_at
  ` as ProductRow[];
}
