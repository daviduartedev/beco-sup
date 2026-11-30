import { EyeIcon, EyeOffIcon, PackageSearchIcon, PencilIcon, PlusIcon, SearchIcon } from "lucide-react";

import { setProductStatus } from "@/app/painel/actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button, LinkButton } from "@/components/ui/button";
import { statusLabel, listAdminProducts, type ProductStatus } from "@/lib/admin";
import { formatPrice, normalizeText, versionLabel } from "@/lib/catalog";
import { mediaUrl } from "@/lib/media";
import { ToastNotice } from "@/components/feedback/toast-notice";
import { ActionButton } from "@/components/admin/action-button";

const filters: { id: ProductStatus | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "publicado", label: "Publicados" },
  { id: "rascunho", label: "Rascunhos" },
  { id: "oculto", label: "Ocultos" },
];

export default async function ProductsPage({ searchParams }: PageProps<"/painel">) {
  const params = await searchParams;
  const status = (typeof params.estado === "string" ? params.estado : "todos") as ProductStatus | "todos";
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const products = await listAdminProducts();

  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  const visible = products.filter(
    (product) =>
      (status === "todos" || product.status === status) &&
      terms.every((term) =>
        normalizeText([product.name, product.brand, product.size, product.flavor, product.categoryName].filter(Boolean).join(" ")).includes(term),
      ),
  );
  const counts = Object.fromEntries(filters.map((f) => [f.id, f.id === "todos" ? products.length : products.filter((p) => p.status === f.id).length]));
  const linkFor = (next: string) => {
    const search = new URLSearchParams();
    if (next !== "todos") search.set("estado", next);
    if (query) search.set("q", query);
    const value = search.toString();
    return value ? `/painel?${value}` : "/painel";
  };

  return (
    <div className="flex flex-col gap-6">
      {params.entrou === "1" && <ToastNotice kind="success" message="Você entrou no painel da Beco." queryKey="entrou" />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Gerenciar catálogo</p>
          <h1 className="mt-1 font-headline text-3xl">Produtos</h1>
          <p className="mt-2 text-sm text-muted-foreground">Preços, fotos e disponibilidade da sua loja.</p>
        </div>
        <LinkButton href="/painel/produtos/novo" size="lg" className="w-full sm:w-auto">
          <PlusIcon aria-hidden className="size-4" />
          Cadastrar produto
        </LinkButton>
      </div>

      {params.excluido === "1" && <ToastNotice kind="success" message="Produto excluído." queryKey="excluido" />}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Filtrar por estado" className="-mx-gutter flex gap-2 overflow-x-auto px-gutter md:mx-0 md:px-0">
          {filters.map((filter) => (
            <a
              key={filter.id}
              href={linkFor(filter.id)}
              aria-current={status === filter.id ? "page" : undefined}
              className={
                status === filter.id
                  ? "inline-flex h-control shrink-0 items-center gap-2 rounded-lg border border-ink bg-ink px-4 text-sm font-semibold text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  : "inline-flex h-control shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
              }
            >
              {filter.label}
              <span className="tabular-nums opacity-80">{counts[filter.id]}</span>
            </a>
          ))}
        </nav>
        <form role="search" action="/painel" className="flex w-full gap-2 md:w-auto">
          {status !== "todos" && <input type="hidden" name="estado" value={status} />}
          <label htmlFor="busca-painel" className="sr-only">
            Buscar produto, marca ou sabor
          </label>
          <input
            id="busca-painel"
            name="q"
            type="search"
            aria-keyshortcuts="/"
            title="Buscar produtos (atalho /)"
            defaultValue={query}
            placeholder="Buscar produto, marca ou sabor"
            className="h-control-sm w-full min-w-0 rounded-md border border-input bg-card px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30 md:w-72"
          />
          <Button type="submit" variant="outline" size="icon" aria-label="Buscar" className="border-border">
            <SearchIcon aria-hidden />
          </Button>
        </form>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-card p-8">
          <PackageSearchIcon aria-hidden className="size-8" />
          <h2 className="font-headline text-3xl">Nenhum produto aqui</h2>
          <p className="text-muted-foreground">
            {query || status !== "todos"
              ? "Nenhum produto corresponde a este filtro. Limpe a busca ou escolha outro estado."
              : "Comece cadastrando o primeiro produto do catálogo."}
          </p>
          {query || status !== "todos" ? (
            <LinkButton href="/painel" variant="outline" className="border-border">
              Ver todos os produtos
            </LinkButton>
          ) : (
            <LinkButton href="/painel/produtos/novo">Cadastrar produto</LinkButton>
          )}
        </div>
      ) : (
        <ul aria-label={`${visible.length} produtos`} className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
          {visible.map((product) => {
            const version = versionLabel(product);
            return (
              <li key={product.id} className="grid grid-cols-[4rem_1fr] items-center gap-x-3 gap-y-3 p-3 md:p-4 md:grid-cols-[4rem_minmax(0,2fr)_minmax(0,1fr)_7rem_8rem_auto]">
                {product.coverPath ? (
                  <img src={mediaUrl(product.coverPath)} alt="" width={64} height={64} className="size-16 rounded-md bg-media object-cover" />
                ) : (
                  <span className="grid size-16 place-items-center rounded-md border border-dashed border-input text-center text-[0.65rem] leading-tight text-muted-foreground">
                    Sem foto
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-bold">{product.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {product.brand}
                    {version && ` · ${version}`}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 md:hidden">
                    <StatusBadge status={product.status} />
                    <span className="text-sm">{product.priceCents === null ? "Sem preço" : formatPrice(product.priceCents)}</span>
                  </div>
                </div>
                <p className="hidden text-sm text-muted-foreground md:block">{product.categoryName}</p>
                <p className="hidden text-sm tabular-nums md:block">
                  {product.priceCents === null ? <span className="text-muted-foreground">Sem preço</span> : formatPrice(product.priceCents)}
                </p>
                <div className="hidden flex-col items-start gap-1 md:flex">
                  <StatusBadge status={product.status} />
                  <span className="text-xs text-muted-foreground">
                    {product.availability === "disponivel" ? "Disponível" : product.availability === "indisponivel" ? "Indisponível" : "Sem disponibilidade"}
                  </span>
                </div>
                <div className="col-span-2 flex flex-wrap justify-end gap-2 md:col-span-1">
                  {product.status === "publicado" ? (
                    <ActionButton action={setProductStatus.bind(null, product.id, "oculto")} pendingMessage="Ocultando..." ariaLabel={`Ocultar ${product.name}, ${version}`}>
                      <EyeOffIcon aria-hidden className="size-4" />
                      Ocultar
                    </ActionButton>
                  ) : (
                    <ActionButton action={setProductStatus.bind(null, product.id, "publicado")} pendingMessage="Publicando..." ariaLabel={`Publicar ${product.name}, ${version}`}>
                      <EyeIcon aria-hidden className="size-4" />
                      {product.status === "oculto" ? "Republicar" : "Publicar"}
                    </ActionButton>
                  )}
                  <LinkButton href={`/painel/produtos/${product.id}`} variant="accent" aria-label={`Editar ${product.name}, ${version}`}>
                    <PencilIcon aria-hidden className="size-4" />
                    Editar
                  </LinkButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">
        Estados: {Object.values(statusLabel).join(", ")}. Só produtos publicados aparecem na vitrine.
      </p>
    </div>
  );
}
