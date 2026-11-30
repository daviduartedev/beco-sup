"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminProduct, missingForPublish, requireAdmin, type Availability, type ProductStatus } from "@/lib/admin";
import { getAuth } from "@/lib/auth";
import { parsePrice, slugify } from "@/lib/catalog";
import { database, databaseTransaction } from "@/lib/db";
import { deletePhotos, uploadPhoto } from "@/lib/storage";
import { MB } from "@/lib/upload-limits";
import { uploadLimits } from "@/lib/upload-policy";
import { serverEnv } from "@/lib/env";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; success?: string; saved?: boolean; notificationKind?: "success" | "error" | "warning" | "info" };
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function safeErrorMessage(error: unknown) {
  let message = error instanceof Error ? error.message : "Erro sem detalhes.";
  for (const key of ["DATABASE_URL", "NEON_AUTH_COOKIE_SECRET", "BECO_STORAGE_ACCESS_KEY_ID", "BECO_STORAGE_SECRET_ACCESS_KEY", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"]) {
    try { const value = serverEnv(key); message = message.split(value).join("[redacted]"); } catch { /* Variável de outra plataforma. */ }
  }
  return message.replace(/https?:\/\/\S+/g, "[endpoint]").slice(0, 500);
}

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}
function files(form: FormData, key: string) {
  return form.getAll(key).filter((value): value is File => value instanceof File && value.size > 0);
}
function refresh() {
  revalidatePath("/");
  revalidatePath("/produtos/[slug]", "page");
  revalidatePath("/painel", "layout");
}
async function cleanup(paths: string[]) {
  if (!paths.length) return;
  try { await deletePhotos(paths); }
  catch { console.error("Não foi possível limpar fotos sem referência no Neon Storage."); }
}

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const password = text(form, "password");
  if (!email || !password) return { error: "Informe e-mail e senha." };
  const { data, error } = await getAuth().signIn.email({ email, password });
  if (error || !data?.user) return { error: "E-mail ou senha incorretos. Confira e tente de novo." };
  const sql = database();
  const admins = await sql.query("SELECT user_id FROM public.admins WHERE user_id=$1", [data.user.id]);
  if (!admins.length) {
    await getAuth().signOut();
    return { error: "Esta conta não tem acesso ao painel. Peça um convite para a Beco." };
  }
  redirect("/painel?entrou=1");
}

export async function signOut() {
  await getAuth().signOut();
  redirect("/painel/entrar?saiu=1");
}

export async function saveProduct(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const limits = uploadLimits();
  const existingId = text(form, "id");
  const intent = text(form, "intent");
  const name = text(form, "name");
  const brand = text(form, "brand");
  const categoryId = text(form, "category_id");
  const size = text(form, "size") || null;
  const flavor = text(form, "flavor") || null;
  const description = text(form, "description") || null;
  const value = text(form, "availability");
  const availability = (["disponivel", "indisponivel"].includes(value) ? value : null) as Availability | null;
  const price = parsePrice(text(form, "price"));
  const cover = files(form, "cover")[0];
  const gallery = files(form, "gallery");
  const uploads = [cover, ...gallery].filter(Boolean) as File[];
  const fieldErrors: Record<string, string> = {};

  if (!["salvar", "publicar", "ocultar"].includes(intent)) return { error: "Escolha salvar, publicar ou ocultar o produto." };
  if (!name || name.length > 120) fieldErrors.name = "Informe um nome com até 120 caracteres.";
  if (!brand || brand.length > 80) fieldErrors.brand = "Informe uma marca com até 80 caracteres.";
  if (!categoryId) fieldErrors.category_id = "Escolha uma categoria.";
  if (size && size.length > 40) fieldErrors.size = "Use até 40 caracteres.";
  if (flavor && flavor.length > 60) fieldErrors.flavor = "Use até 60 caracteres.";
  if (description && description.length > 2000) fieldErrors.description = "Use até 2.000 caracteres.";
  if (price === "invalido" || (typeof price === "number" && price > 10000000)) fieldErrors.price = "Use um valor até R$ 100.000,00 ou deixe em branco.";
  for (const file of uploads) {
    if (!IMAGE_TYPES[file.type] || file.size > limits.fileMb * MB) {
      fieldErrors[file === cover ? "cover" : "gallery"] = `Envie JPG, PNG ou WebP com até ${limits.fileMb} MB por foto.`;
    }
  }
  if (uploads.reduce((sum, file) => sum + file.size, 0) > limits.totalMb * MB) fieldErrors.gallery = `Envie até ${limits.totalMb} MB de fotos por vez.`;
  if (Object.keys(fieldErrors).length) return { error: "Corrija os campos destacados para salvar.", fieldErrors };

  const current = existingId ? await getAdminProduct(existingId) : null;
  if (existingId && !current) return { error: "Produto não encontrado. Recarregue a lista." };
  const id = existingId || crypto.randomUUID();
  const baseSlug = slugify([name, brand, size, flavor].filter(Boolean).join(" ")) || "produto";
  const slug = current?.slug ?? baseSlug + "-" + id.slice(0, 8);
  const staged: string[] = [];
  let coverPath = current?.coverPath ?? null;
  const removedIds = new Set(form.getAll("remove_image").filter((item): item is string => typeof item === "string"));
  const images = (current?.images ?? []).filter((image) => !removedIds.has(image.id));
  let status: ProductStatus = current?.status ?? "rascunho";
  if (intent === "ocultar") status = "oculto";
  const missing = missingForPublish({ name, brand, categoryId, coverPath: cover ? "enviando" : coverPath, availability });
  if (intent === "publicar" && missing.length === 0) status = "publicado";
  if (status === "publicado" && !availability) {
    return { fieldErrors: { availability: "Escolha a disponibilidade para manter o produto publicado." } };
  }

  try {
    if (cover) {
      coverPath = id + "/" + crypto.randomUUID() + "." + IMAGE_TYPES[cover.type];
      await uploadPhoto(coverPath, cover);
      staged.push(coverPath);
    }
    for (const file of gallery) {
      const path = id + "/" + crypto.randomUUID() + "." + IMAGE_TYPES[file.type];
      await uploadPhoto(path, file);
      staged.push(path);
      images.push({ id: crypto.randomUUID(), path });
    }
    await databaseTransaction(async (client) => {
      if (existingId) {
        const locked = await client.query("SELECT id FROM public.products WHERE id=$1 FOR UPDATE", [existingId]);
        if (!locked.rowCount) throw new Error("BECO_EDIT_CONFLICT");
      }
      const query = [
        "INSERT INTO public.products (id, slug, name, brand, category_id, size, flavor, description, price_cents, availability, status, cover_path)",
        "VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)",
        "ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, brand=EXCLUDED.brand, category_id=EXCLUDED.category_id,",
        "size=EXCLUDED.size, flavor=EXCLUDED.flavor, description=EXCLUDED.description, price_cents=EXCLUDED.price_cents,",
        "availability=EXCLUDED.availability, status=EXCLUDED.status, cover_path=EXCLUDED.cover_path",
        "WHERE products.updated_at = $13::timestamptz RETURNING id",
      ].join(" ");
      const result = await client.query(query, [
        id, slug, name, brand, categoryId, size, flavor, description, price, availability, status, coverPath,
        text(form, "updated_at") || current?.updatedAt || null,
      ]);
      if (!result.rowCount) throw new Error("BECO_EDIT_CONFLICT");
      await client.query("DELETE FROM public.product_images WHERE product_id=$1", [id]);
      if (images.length) {
        await client.query([
          "INSERT INTO public.product_images (id, product_id, path, position)",
          "SELECT x.id::uuid, $1::uuid, x.path, (a.ordinality - 1)::integer",
          "FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS a(image, ordinality)",
          "CROSS JOIN LATERAL jsonb_to_record(a.image) AS x(id text, path text)",
        ].join(" "), [id, JSON.stringify(images)]);
      }
    });
  } catch (error) {
    await cleanup(staged);
    const conflict = error instanceof Error && error.message === "BECO_EDIT_CONFLICT";
    if (!conflict) console.error("Falha ao salvar no Neon", { name: error instanceof Error ? error.name : "erro", code: (error as { code?: string }).code, message: safeErrorMessage(error) });
    return { notificationKind: conflict ? "warning" : "error", error: conflict
      ? "Outra alteração foi salva neste produto. Recarregue a página antes de tentar novamente."
      : "Não foi possível salvar o produto e as fotos. Os dados anteriores foram preservados. Tente novamente." };
  }

  const obsolete = (current?.images ?? []).filter((image) => removedIds.has(image.id)).map((image) => image.path);
  if (cover && current?.coverPath) obsolete.push(current.coverPath);
  await cleanup(obsolete);
  refresh();
  if (!existingId) {
    if (intent === "publicar" && missing.length) redirect("/painel/produtos/" + id + "?faltando=" + encodeURIComponent(missing.join(", ")));
    redirect("/painel/produtos/" + id + "?salvo=" + (status === "publicado" ? "publicado" : "criado"));
  }
  if (intent === "publicar" && missing.length) return { saved: true, notificationKind: "warning", error: "Rascunho salvo. Para publicar, preencha " + missing.join(", ") + "." };
  return { saved: true, success: status === "oculto" ? "Produto oculto. Ele saiu da vitrine." : "Alterações salvas." };
}

export async function setProductStatus(id: string, status: ProductStatus) {
  const { sql } = await requireAdmin();
  if (!["publicado", "oculto"].includes(status)) throw new Error("Estado inválido.");
  const product = await getAdminProduct(id);
  if (!product) redirect("/painel");
  const missing = missingForPublish(product);
  if (status === "publicado" && missing.length) redirect("/painel/produtos/" + id + "?faltando=" + encodeURIComponent(missing.join(", ")));
  try { await sql.query("UPDATE public.products SET status=$1 WHERE id=$2::uuid", [status, id]); }
  catch { redirect("/painel/produtos/" + id + "?erro=" + encodeURIComponent("Não foi possível alterar a publicação. Tente novamente.")); }
  refresh();
  return { success: status === "publicado" ? "Produto publicado na vitrine." : "Produto oculto. Ele saiu da vitrine." };
}

export async function deleteProduct(id: string) {
  const { sql } = await requireAdmin();
  const product = await getAdminProduct(id);
  if (product) {
    try { await sql.query("DELETE FROM public.products WHERE id=$1::uuid", [id]); }
    catch { redirect("/painel/produtos/" + id + "?erro=" + encodeURIComponent("Não foi possível excluir. Tente novamente.")); }
    await cleanup([product.coverPath, ...product.images.map((image) => image.path)].filter((path): path is string => Boolean(path)));
  }
  refresh();
  redirect("/painel?excluido=1");
}

export async function createCategory(_prev: FormState, form: FormData): Promise<FormState> {
  const { sql } = await requireAdmin();
  const name = text(form, "name");
  const slug = slugify(name);
  if (!name || name.length > 60 || !slug) return { fieldErrors: { name: "Informe um nome com até 60 caracteres, incluindo letras ou números." } };
  try {
    await sql.query("INSERT INTO public.categories(name, slug, position) VALUES ($1,$2,(SELECT COALESCE(max(position),0)+1 FROM public.categories))", [name, slug]);
  } catch { return { error: "Não foi possível criar. Confira se a categoria já existe e tente novamente." }; }
  refresh();
  return { success: "Categoria “" + name + "” criada." };
}

export async function renameCategory(_prev: FormState, form: FormData): Promise<FormState> {
  const { sql } = await requireAdmin();
  const name = text(form, "name");
  const slug = slugify(name);
  if (!name || name.length > 60 || !slug) return { error: "Informe um nome com até 60 caracteres, incluindo letras ou números." };
  try { await sql.query("UPDATE public.categories SET name=$1, slug=$2 WHERE id=$3::uuid", [name, slug, text(form, "id")]); }
  catch { return { error: "Não foi possível renomear. Confira se já existe outra categoria com esse nome." }; }
  refresh();
  return { success: "Nome atualizado." };
}

export async function deleteCategory(_prev: FormState, form: FormData): Promise<FormState> {
  const { sql } = await requireAdmin();
  try { await sql.query("DELETE FROM public.categories WHERE id=$1::uuid", [text(form, "id")]); }
  catch { return { notificationKind: "warning", error: "Não foi possível excluir. A categoria precisa estar sem produtos." }; }
  refresh();
  return { success: "Categoria excluída." };
}
