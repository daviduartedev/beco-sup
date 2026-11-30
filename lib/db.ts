import "server-only";
import { neon, Pool, neonConfig, type PoolClient } from "@neondatabase/serverless";
import { serverEnv } from "@/lib/env";

export function database() {
  return neon(serverEnv("DATABASE_URL"));
}

export async function databaseTransaction<T>(operation: (client: PoolClient) => Promise<T>): Promise<T> {
  neonConfig.webSocketConstructor = WebSocket;
  const pool = new Pool({ connectionString: serverEnv("DATABASE_URL") });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}
