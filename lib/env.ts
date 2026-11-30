import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export function serverEnv(name: string, ...fallbackNames: string[]) {
  for (const key of [name, ...fallbackNames]) {
    let value: unknown;
    try {
      value = (getCloudflareContext().env as Record<string, unknown>)[key];
    } catch {
      // Fora do Workers, o Next.js carrega as variáveis em process.env.
    }
    value ??= process.env[key];
    if (typeof value === "string" && value) return value;
  }
  throw new Error(`Configure ${[name, ...fallbackNames].join(" ou ")} no ambiente do servidor.`);
}
