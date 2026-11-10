import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

type SupabaseBindings = {
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
};

function report(status: string, httpStatus: number) {
  return Response.json({ status }, {
    status: httpStatus,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET() {
  const { env } = getCloudflareContext();
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } =
    env as SupabaseBindings;

  if (!url || !key) {
    return report("configuracao_ausente", 503);
  }

  let endpoint: URL;
  try {
    const project = new URL(url);
    const isLocal = project.hostname === "localhost" || project.hostname === "127.0.0.1";
    if (project.protocol !== "https:" && !(isLocal && project.protocol === "http:")) {
      return report("configuracao_invalida", 503);
    }
    endpoint = new URL("/rest/v1/rpc/beco_l01_connection_probe", project);
  } catch {
    return report("configuracao_invalida", 503);
  }

  try {
    const response = await fetch(endpoint, {
      headers: { apikey: key },
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok || (await response.json()) !== true) {
      return report("leitura_falhou", 502);
    }

    return report("ok", 200);
  } catch {
    return report("leitura_falhou", 502);
  }
}
