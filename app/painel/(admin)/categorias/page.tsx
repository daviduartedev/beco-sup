import { CategoriesManager } from "@/components/admin/categories-manager";
import { listAdminCategories } from "@/lib/admin";

export default async function CategoriesPage() {
  const categories = await listAdminCategories();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-semibold text-muted-foreground">Organizar catálogo</p>
        <h1 className="mt-1 font-headline text-3xl">Categorias</h1>
        <p className="mt-2 max-w-prose text-muted-foreground">
          Cada produto pertence a uma categoria. Só é possível excluir categorias sem produtos.
        </p>
      </div>
      <CategoriesManager categories={categories} />
    </div>
  );
}
