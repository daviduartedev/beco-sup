import { ArrowLeftIcon } from "lucide-react";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/admin/product-form";
import { LinkButton } from "@/components/ui/button";
import { getAdminProduct, listAdminCategories } from "@/lib/admin";
import { versionLabel } from "@/lib/catalog";
import { uploadLimits } from "@/lib/upload-policy";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProductPage({ params, searchParams }: PageProps<"/painel/produtos/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [product, categories, query] = await Promise.all([getAdminProduct(id), listAdminCategories(), searchParams]);
  if (!product) notFound();

  const notice =
    typeof query.erro === "string"
      ? { kind: "error" as const, text: query.erro.slice(0, 500), queryKey: "erro" }
      : typeof query.faltando === "string"
      ? { kind: "warning" as const, text: `Salvo como rascunho. Para publicar, preencha: ${query.faltando.slice(0, 500)}.`, queryKey: "faltando" }
      : query.salvo === "publicado"
        ? { kind: "success" as const, text: "Produto cadastrado e publicado. Ele já aparece na vitrine.", queryKey: "salvo" }
        : query.salvo === "criado"
          ? { kind: "success" as const, text: "Rascunho criado. Complete os dados e publique quando estiver pronto.", queryKey: "salvo" }
          : undefined;
  const version = versionLabel(product);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <LinkButton href="/painel" variant="link" className="h-auto px-0 text-muted-foreground">
          <ArrowLeftIcon aria-hidden className="size-4" />
          Produtos
        </LinkButton>
        <p className="eyebrow tag mt-2">{product.brand}</p>
        <h1 className="mt-2 font-headline text-2xl md:text-3xl">{product.name}</h1>
        {version && <p className="mt-1 text-muted-foreground">{version}</p>}
      </div>
      <ProductForm
        limits={uploadLimits()}
        product={product}
        categories={categories.map(({ id: categoryId, name }) => ({ id: categoryId, name }))}
        notice={notice}
      />
    </div>
  );
}
