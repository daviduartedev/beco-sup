import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { serverEnv } from "@/lib/env";

export function getAuth() {
  return createNeonAuth({
    baseUrl: serverEnv("NEON_AUTH_BASE_URL"),
    cookies: { secret: serverEnv("NEON_AUTH_COOKIE_SECRET") },
  });
}
