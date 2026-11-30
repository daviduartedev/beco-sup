import { database } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = database();
    const [row] = await sql`SELECT count(*)::integer AS categories FROM public.categories`;
    return Response.json({ status: "ok", database: "neon", categories: row.categories }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "leitura_falhou" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
