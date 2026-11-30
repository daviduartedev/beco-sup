import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { Pool, neonConfig } from "@neondatabase/serverless";

neonConfig.webSocketConstructor = WebSocket;
const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
const client = await pool.connect();

try {
  await client.query(`CREATE TABLE IF NOT EXISTS public.beco_migrations (
    name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const files = (await readdir("database/migrations")).filter((file) => file.endsWith(".sql")).sort();
  for (const name of files) {
    const source = await readFile(`database/migrations/${name}`, "utf8");
    const checksum = createHash("sha256").update(source).digest("hex");
    const existing = await client.query("SELECT checksum FROM public.beco_migrations WHERE name = $1", [name]);
    if (existing.rowCount) {
      if (existing.rows[0].checksum !== checksum) throw new Error(`A migração aplicada foi alterada: ${name}`);
      continue;
    }
    await client.query("BEGIN");
    try {
      await client.query(source.replace(/^begin;\s*/i, "").replace(/commit;\s*$/i, ""));
      await client.query("INSERT INTO public.beco_migrations(name, checksum) VALUES ($1, $2)", [name, checksum]);
      await client.query("COMMIT");
      console.log(`Migração aplicada: ${name}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
} finally {
  client.release();
  await pool.end();
}
