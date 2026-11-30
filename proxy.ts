import { getAuth } from "@/lib/auth";
import type { NextRequest } from "next/server";

export default function proxy(request: NextRequest) {
  // As credenciais do Worker só estão disponíveis durante a requisição.
  return getAuth().middleware({ loginUrl: "/painel/entrar", publicRoutes: ["/painel/entrar"] })(request);
}

export const config = { matcher: ["/painel/:path*"] };
