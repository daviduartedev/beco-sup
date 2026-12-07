import { Storefront } from "@/components/store/storefront";
import { ALL_CATEGORIES, cleanText, isCategoryFilter, isSortOrder } from "@/lib/catalog";
import { getStoreCatalog } from "@/lib/catalog-data";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const [params, catalog] = await Promise.all([searchParams, getStoreCatalog()]);
  const category = first(params.categoria);
  const sort = first(params.ordem);

  return (
    <Storefront
      categories={catalog.categories}
      products={catalog.products}
      loadFailed={catalog.error}
      initialPage={first(params.pagina)}
      initial={{
        search: cleanText(first(params.busca)).slice(0, 80),
        category: isCategoryFilter(category, catalog.categories) ? category : ALL_CATEGORIES,
        sort: isSortOrder(sort) ? sort : "destaques",
      }}
    />
  );
}
