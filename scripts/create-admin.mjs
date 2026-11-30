import { randomBytes } from "node:crypto";
import { appendFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const email = process.env.SEED_ADMIN_EMAIL ?? "admin@beco.test";
const password = process.env.SEED_ADMIN_PASSWORD ?? randomBytes(24).toString("base64url");
if (!process.env.SEED_ADMIN_PASSWORD) {
  await appendFile(".env.local", "\nSEED_ADMIN_EMAIL=" + email + "\nSEED_ADMIN_PASSWORD=" + password + "\n");
}

const baseUrl = process.env.NEON_AUTH_BASE_URL?.replace(/\/$/, "");
if (!baseUrl) throw new Error("Execute neon deploy antes de criar a conta.");

async function account(userEmail, name) {
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost:3100" },
    body: JSON.stringify({ email: userEmail, password, name }),
  };
  let response = await fetch(baseUrl + "/sign-in/email", options);
  if (!response.ok) response = await fetch(baseUrl + "/sign-up/email", options);
  const result = await response.json();
  if (!response.ok || !result.user?.id) throw new Error("Não foi possível preparar " + userEmail + ": " + (result.message ?? response.status));
  return result.user.id;
}

const sql = neon(process.env.DATABASE_URL);
const adminId = await account(email, "Beco Administração");
await sql`INSERT INTO public.admins(user_id) VALUES (${adminId}) ON CONFLICT DO NOTHING`;
await account("sem-acesso@beco.test", "Teste sem acesso");
console.log("Contas preparadas: " + email + " (admin), sem-acesso@beco.test (sem acesso). Senha em .env.local.");
