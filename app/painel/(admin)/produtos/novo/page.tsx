import { ArrowLeftIcon } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { LinkButton } from "@/components/ui/button";
import { listAdminCategories } from "@/lib/admin";
import { uploadLimits } from "@/lib/upload-policy";

export default async function NewProductPage() {
  const categories = await listAdminCategories();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <LinkButton href="/painel" variant="link" className="h-auto px-0 text-muted-foreground">
          <ArrowLeftIcon aria-hidden className="size-4" />
          Produtos
        </LinkButton>
        <h1 className="mt-2 font-headline text-2xl md:text-3xl">Cadastrar produto</h1>
        <p className="mt-2 text-muted-foreground">
          Cada combinação de tamanho e sabor é um produto próprio, com foto, preço e disponibilidade.
        </p>
      </div>
      {categories.length === 0 ? (
        <p role="alert" className="rounded-md border border-ink/20 bg-accent p-4 text-sm">
          Crie uma categoria antes de cadastrar produtos.{" "}
          <a href="/painel/categorias" className="font-semibold underline underline-offset-4">
            Ir para categorias
          </a>
        </p>
      ) : (
        <ProductForm categories={categories.map(({ id, name }) => ({ id, name }))} limits={uploadLimits()} />
      )}
    </div>
  );
}
