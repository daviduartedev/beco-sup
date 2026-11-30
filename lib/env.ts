import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export function serverEnv(name: string) {
  let value: unknown;
  try {
    value = (getCloudflareContext().env as Record<string, unknown>)[name];
  } catch {
    // Fora do Workers, o Next.js carrega .env.local em process.env.
  }
  value ??= process.env[name];
  if (typeof value !== "string" || !value) throw new Error(`Configure ${name} no ambiente do servidor.`);
  return value;
}
