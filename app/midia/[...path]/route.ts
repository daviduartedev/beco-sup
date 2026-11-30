import { currentAdmin } from "@/lib/admin";
import { database } from "@/lib/db";
import { readPhoto } from "@/lib/storage";

export const dynamic = "force-dynamic";
const SEGMENT = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/;

export async function GET(_request: Request, ctx: RouteContext<"/midia/[...path]">) {
  const { path } = await ctx.params;
  const notFound = () => new Response("Não encontrado", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (path.length !== 2 || !path.every((segment) => SEGMENT.test(segment) && !segment.includes(".."))) return notFound();
  const key = path.join("/");
  const sql = database();
  const rows = await sql`
    SELECT p.status FROM public.products p
    WHERE p.cover_path = ${key} OR EXISTS (
      SELECT 1 FROM public.product_images i WHERE i.product_id = p.id AND i.path = ${key}
    )
  `;
  if (!rows.length) return notFound();
  if (!rows.some((row) => row.status === "publicado") && !(await currentAdmin())) return notFound();

  try {
    const image = await readPhoto(key);
    if (!image.Body) return notFound();
    const bytes = await image.Body.transformToByteArray();
    return new Response(Uint8Array.from(bytes).buffer, {
      headers: {
        "Content-Type": image.ContentType ?? "application/octet-stream",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 404) return notFound();
    console.error("Falha ao ler foto", error instanceof Error ? error.name : "erro");
    return new Response("Não foi possível carregar a foto.", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
