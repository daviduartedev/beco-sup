/*
 * Baixa as fotos de teste do Unsplash usadas pelo seed local.
 * Licença Unsplash: uso livre, inclusive comercial, sem exigência de atribuição.
 * Mesmo assim, os créditos ficam em supabase/seed/fotos/CREDITOS.md.
 *
 * Uso: node scripts/download-seed-photos.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";

export const seedPhotos = [
  { file: "whey-concentrado-900-chocolate.jpg", id: "1693996045300-521e9d08cabc", page: "4CzpHxVzTFA", author: "Alex Saks", user: "alexsaks" },
  { file: "whey-concentrado-900-chocolate-2.jpg", id: "1775199603318-7f8a9a63b40d", page: "PSiWzYyLwuQ", author: "Alex Saks", user: "alexsaks" },
  { file: "creatina-monohidratada-300.jpg", id: "1693996045435-af7c48b9cafb", page: "lVZGEyL_j40", author: "Alex Saks", user: "alexsaks" },
  { file: "creatina-monohidratada-300-2.jpg", id: "1693996045838-980674653385", page: "7lQ1m08Z7eE", author: "Alex Saks", user: "alexsaks" },
  { file: "pre-treino-citrico-200-limao.jpg", id: "1704650311162-153bbf7f17b0", page: "9tyAvsPcDPU", author: "Alex Saks", user: "alexsaks" },
];


async function download(id, query, target) {
  const response = await fetch(`https://images.unsplash.com/photo-${id}?${query}`);
  if (!response.ok) throw new Error(`Falha ao baixar ${id}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(target, bytes);
  return bytes.length;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("download-seed-photos.mjs")) {
  await mkdir("supabase/seed/fotos", { recursive: true });
  let total = 0;
  for (const photo of seedPhotos) {
    total += await download(photo.id, "w=1200&h=1200&fit=crop&crop=entropy&q=78&fm=jpg", `supabase/seed/fotos/${photo.file}`);
  }

  const lines = [
    "# Créditos das fotos de teste",
    "",
    "Fotos do [Unsplash](https://unsplash.com/license), usadas só como dados de teste até a Beco enviar as fotos reais dos produtos.",
    "",
    "| Arquivo | Autor | Foto |",
    "| --- | --- | --- |",
    ...seedPhotos.map(
      (p) => `| ${p.file} | [${p.author}](https://unsplash.com/@${p.user}) | [unsplash.com/photos/${p.page}](https://unsplash.com/photos/${p.page}) |`,
    ),
    "",
  ];
  await writeFile("supabase/seed/fotos/CREDITOS.md", lines.join("\n"));
  console.log(`Fotos baixadas: ${seedPhotos.length} (${(total / 1024 / 1024).toFixed(2)} MB)`);
}
