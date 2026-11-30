import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { categories, products } from "../supabase/seed/catalogo.mjs";

const sql = neon(process.env.DATABASE_URL);
const storage = new S3Client({ forcePathStyle: true, requestChecksumCalculation: "WHEN_REQUIRED" });
for (const category of categories) {
  await sql`INSERT INTO public.categories(slug, name, position)
    VALUES (${category.slug}, ${category.name}, ${category.position}) ON CONFLICT DO NOTHING`;
}
let created = 0;
for (const [position, product] of products.entries()) {
  const existing = await sql`SELECT id FROM public.products WHERE slug = ${product.slug}`;
  if (existing.length) continue;
  const id = randomUUID();
  const images = [];
  for (const name of product.photos) {
    const path = id + "/" + name;
    const body = await readFile("supabase/seed/fotos/" + name);
    await storage.send(new PutObjectCommand({
      Bucket: "uploads", Key: path, Body: body, ContentType: "image/jpeg",
    }));
    images.push(path);
  }
  const [category] = await sql`SELECT id FROM public.categories WHERE slug = ${product.category}`;
  await sql.transaction([
    sql`INSERT INTO public.products(id, slug, name, brand, category_id, size, flavor,
      price_cents, availability, status, description, cover_path, position)
      VALUES (${id}, ${product.slug}, ${product.name}, ${product.brand}, ${category.id},
      ${product.size}, ${product.flavor}, ${product.price_cents}, ${product.availability},
      ${product.status}, ${product.description ?? null}, ${images[0]}, ${position})`,
    ...images.slice(1).map((path, index) =>
      sql`INSERT INTO public.product_images(product_id, path, position) VALUES (${id}, ${path}, ${index})`),
  ]);
  created++;
}
console.log("Seed Neon concluído: " + created + " produtos de teste criados. Cadastros existentes foram preservados.");
