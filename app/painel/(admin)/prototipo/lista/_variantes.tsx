"use client";

/**
 * PROTÓTIPO DESCARTÁVEL. Três layouts para a lista de produtos do painel.
 * A: lista compacta com linhas expansíveis que mostram as variações.
 * B: grade visual com faixa "Precisa de atenção" no topo.
 * C: estoque primeiro: tabela plana de variações com ajuste rápido de quantidade.
 */

import { Fragment, useMemo, useState } from "react";
import { AlertTriangleIcon, ChevronDownIcon, ChevronRightIcon, MinusIcon, PencilIcon, PlusIcon, SearchIcon, StarIcon } from "lucide-react";

import { StateDump } from "@/components/prototype/prototype-switcher";
import { Button, LinkButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { StatusTag, StockBadge } from "../_comum";
import { brandName, categoryName, formatPrice, priceSummary, stockSummary, variantLabel, type Draft, type Status, type Variant } from "../_dados";

const editHref = (variant: string) => `/painel/prototipo/cadastro?variante=${variant}`;

function useProducts(initial: Draft[]) {
  const [products, setProducts] = useState<Draft[]>(() => structuredClone(initial));
  const setStock = (productId: string, variantId: string, stock: number | null) =>
    setProducts((list) =>
      list.map((p) => (p.id !== productId ? p : { ...p, variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock } : v)) })),
    );
  const setStatus = (productId: string, status: Status) => setProducts((list) => list.map((p) => (p.id === productId ? { ...p, status } : p)));
  return { products, setStock, setStatus };
}

function Header({ subtitle }: { subtitle: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow tag">Catálogo</p>
        <h1 className="mt-1 font-headline text-4xl">Produtos</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <LinkButton href="/painel/prototipo/cadastro?produto=novo" size="lg" className="uppercase tracking-[0.06em]">
        <PlusIcon aria-hidden className="size-4" /> Cadastrar produto
      </LinkButton>
    </div>
  );
}

function Search({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative w-full md:w-80">
      <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input aria-label="Buscar produto, marca ou sabor" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Buscar produto, marca ou sabor" className="h-control-sm bg-card pl-9" />
    </div>
  );
}

const matches = (p: Draft, q: string) =>
  [p.name, brandName(p.brandId), ...p.variants.map((v) => v.flavor)].join(" ").toLowerCase().includes(q.trim().toLowerCase());

function Thumb({ src }: { src: string | null }) {
  return src ? (
    <img src={src} alt="" className="size-14 shrink-0 rounded-md bg-media object-cover" />
  ) : (
    <span className="grid size-14 shrink-0 place-items-center rounded-md border border-dashed border-input text-[0.65rem] text-muted-foreground">Sem foto</span>
  );
}

// ───────────────────────── Variante A ─────────────────────────

export function VariantA({ initial }: { initial: Draft[] }) {
  const { products, setStock, setStatus } = useProducts(initial);
  const [open, setOpen] = useState<Set<string>>(new Set([initial[0]?.id]));
  const [q, setQ] = useState("");
  const [status, setStatusFilter] = useState<Status | "todos">("todos");
  const visible = products.filter((p) => (status === "todos" || p.status === status) && matches(p, q));
  const toggle = (id: string) => setOpen((s) => (s.has(id) ? new Set([...s].filter((x) => x !== id)) : new Set([...s, id])));

  return (
    <div className="flex flex-col gap-6">
      <Header subtitle="Lista compacta. Abra uma linha para ver e ajustar o estoque de cada variação." />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav className="flex gap-2">
          {(["todos", "publicado", "rascunho", "oculto"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`inline-flex h-control-sm items-center gap-2 rounded-sm border px-3 text-sm font-semibold ${status === s ? "border-ink bg-ink text-primary" : "border-border text-muted-foreground"}`}
            >
              {s === "todos" ? "Todos" : s === "publicado" ? "Publicados" : s === "rascunho" ? "Rascunhos" : "Ocultos"}
              <span className="tabular-nums opacity-80">{s === "todos" ? products.length : products.filter((p) => p.status === s).length}</span>
            </button>
          ))}
        </nav>
        <Search value={q} onChange={setQ} />
      </div>

      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
        {visible.map((p) => {
          const s = stockSummary(p.variants);
          const isOpen = open.has(p.id);
          return (
            <li key={p.id}>
              <div className="grid grid-cols-[auto_3.5rem_1fr_auto] items-center gap-3 p-3 md:grid-cols-[auto_3.5rem_minmax(0,2fr)_minmax(0,1fr)_8rem_9rem_auto]">
                <button type="button" onClick={() => toggle(p.id)} aria-expanded={isOpen} aria-label={`Variações de ${p.name}`} className="grid size-8 place-items-center rounded-sm hover:bg-muted">
                  {isOpen ? <ChevronDownIcon className="size-4" /> : <ChevronRightIcon className="size-4" />}
                </button>
                <Thumb src={p.cover} />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate font-bold">
                    {p.featured && <StarIcon aria-label="Destaque" className="size-4 shrink-0 fill-primary text-ink" />}
                    {p.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {brandName(p.brandId)} · {p.variants.length} {p.variants.length === 1 ? "variação" : "variações"}
                  </p>
                </div>
                <p className="hidden text-sm md:block">{categoryName(p.categoryId)}</p>
                <p className="hidden text-sm tabular-nums md:block">{priceSummary(p.variants)}</p>
                <div className="hidden flex-col items-start gap-1 md:flex">
                  <StatusTag status={p.status} />
                  <span className={`text-xs tabular-nums ${s.zeroed || s.missing ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
                    {s.total} un.{s.zeroed > 0 && ` · ${s.zeroed} zerada${s.zeroed > 1 ? "s" : ""}`}
                  </span>
                </div>
                <div className="col-span-4 flex justify-end gap-2 md:col-span-1">
                  {p.status === "publicado" ? (
                    <Button variant="outline" onPress={() => setStatus(p.id, "oculto")}>
                      Ocultar
                    </Button>
                  ) : (
                    <Button variant="outline" onPress={() => setStatus(p.id, "publicado")}>
                      Publicar
                    </Button>
                  )}
                  <LinkButton href={editHref("A")} variant="accent">
                    <PencilIcon aria-hidden className="size-4" /> Editar
                  </LinkButton>
                </div>
              </div>
              {isOpen && (
                <table className="mb-3 ml-[4.25rem] w-[calc(100%-5rem)] text-sm md:ml-[7.5rem] md:w-auto">
                  <tbody>
                    {p.variants.map((v) => (
                      <tr key={v.id} className={v.active ? "" : "text-muted-foreground line-through"}>
                        <td className="py-1 pr-6">{variantLabel(v)}</td>
                        <td className="py-1 pr-6 tabular-nums">{formatPrice(v.priceCents)}</td>
                        <td className="py-1 pr-3">
                          <Input
                            aria-label={`Estoque de ${variantLabel(v)}`}
                            inputMode="numeric"
                            value={v.stock === null ? "" : String(v.stock)}
                            placeholder="?"
                            onChange={(e) => {
                              const d = e.target.value.replace(/\D/g, "");
                              setStock(p.id, v.id, d === "" ? null : Number(d));
                            }}
                            className="h-8 w-16 bg-card text-right tabular-nums"
                          />
                        </td>
                        <td className="py-1">
                          <StockBadge stock={v.stock} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </li>
          );
        })}
      </ul>
      <StateDump value={products} />
    </div>
  );
}

// ───────────────────────── Variante B ─────────────────────────

export function VariantB({ initial }: { initial: Draft[] }) {
  const { products } = useProducts(initial);
  const [q, setQ] = useState("");
  const visible = products.filter((p) => matches(p, q));
  const attention = products.flatMap((p) =>
    p.variants.filter((v) => v.active && (v.stock === 0 || v.stock === null) && p.status === "publicado").map((v) => ({ p, v })),
  );

  return (
    <div className="flex flex-col gap-6">
      <Header subtitle="Grade visual. As variações que precisam de reposição aparecem primeiro." />

      {attention.length > 0 && (
        <section className="flex flex-col gap-3 border-2 border-ink bg-primary p-4 text-primary-foreground">
          <h2 className="flex items-center gap-2 font-headline text-2xl">
            <AlertTriangleIcon aria-hidden className="size-5" /> Precisa de atenção ({attention.length})
          </h2>
          <ul className="flex flex-wrap gap-2">
            {attention.map(({ p, v }) => (
              <li key={v.id}>
                <a href={editHref("B")} className="flex items-center gap-2 border border-ink bg-background px-2 py-1.5 text-sm text-foreground hover:bg-muted">
                  <img src={v.photo ?? p.cover ?? undefined} alt="" className="size-8 bg-media object-cover" />
                  <span>
                    <span className="font-semibold">{p.name}</span> · {variantLabel(v)}
                  </span>
                  <StockBadge stock={v.stock} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex justify-end">
        <Search value={q} onChange={setQ} />
      </div>

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {visible.map((p) => {
          const s = stockSummary(p.variants);
          const max = Math.max(1, ...p.variants.map((v) => v.stock ?? 0));
          return (
            <li key={p.id} className="flex flex-col border border-border bg-card">
              <a href={editHref("B")} className="relative block aspect-square bg-media">
                {p.cover ? <img src={p.cover} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-sm text-muted-foreground">Sem foto de capa</span>}
                <span className="absolute top-2 left-2">
                  <StatusTag status={p.status} />
                </span>
                {p.featured && (
                  <span className="absolute top-2 right-2 grid size-7 place-items-center bg-ink">
                    <StarIcon aria-label="Destaque" className="size-4 fill-primary text-primary" />
                  </span>
                )}
              </a>
              <div className="flex flex-1 flex-col gap-2 p-3">
                <p className="text-xs text-muted-foreground uppercase">{brandName(p.brandId)}</p>
                <p className="leading-tight font-bold">{p.name}</p>
                <p className="text-sm tabular-nums">{priceSummary(p.variants)}</p>
                <ul className="mt-auto flex flex-col gap-1">
                  {p.variants.filter((v) => v.active).map((v) => (
                    <li key={v.id} className="grid grid-cols-[1fr_auto] items-center gap-x-2 text-xs">
                      <span className="truncate">{variantLabel(v)}</span>
                      <span className={`tabular-nums ${v.stock ? "" : "font-semibold text-destructive"}`}>{v.stock ?? "?"}</span>
                      <span className="col-span-2 h-1 bg-muted">
                        <span className={`block h-full ${v.stock ? "bg-ink" : "bg-destructive"}`} style={{ width: `${v.stock ? ((v.stock ?? 0) / max) * 100 : 100}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
                <p className={`text-xs font-semibold ${s.available ? "text-success" : "text-destructive"}`}>{s.available ? `${s.total} un. no total` : "Indisponível na vitrine"}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <StateDump value={products} />
    </div>
  );
}

// ───────────────────────── Variante C ─────────────────────────

export function VariantC({ initial }: { initial: Draft[] }) {
  const { products, setStock } = useProducts(initial);
  const [q, setQ] = useState("");
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [touched, setTouched] = useState<Set<string>>(new Set());

  const rows = useMemo(
    () =>
      products
        .filter((p) => matches(p, q))
        .map((p) => ({ p, vs: p.variants.filter((v) => !onlyProblems || (v.active && (v.stock === 0 || v.stock === null))) }))
        .filter(({ vs }) => vs.length > 0),
    [products, q, onlyProblems],
  );

  const bump = (p: Draft, v: Variant, delta: number) => {
    setStock(p.id, v.id, Math.max(0, (v.stock ?? 0) + delta));
    setTouched((t) => new Set([...t, v.id]));
  };

  return (
    <div className="flex flex-col gap-6">
      <Header subtitle="Estoque primeiro. Cada linha é uma variação; ajuste a quantidade sem abrir o produto." />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={onlyProblems} onChange={(e) => setOnlyProblems(e.target.checked)} className="size-4 accent-primary" />
          Mostrar só variações zeradas ou sem estoque informado
        </label>
        <Search value={q} onChange={setQ} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[46rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs tracking-[0.06em] text-muted-foreground uppercase">
              <th className="p-3 font-semibold">Variação</th>
              <th className="p-3 font-semibold">Preço</th>
              <th className="p-3 font-semibold">Estoque</th>
              <th className="p-3 font-semibold">Vitrine</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, vs }) => (
              <Fragment key={p.id}>
                <tr className="border-b border-border bg-muted/60">
                  <th colSpan={4} className="p-2 text-left">
                    <div className="flex items-center gap-3">
                      {p.cover ? <img src={p.cover} alt="" className="size-9 bg-media object-cover" /> : <span className="size-9 bg-media" />}
                      <span className="font-bold">{p.name}</span>
                      <span className="font-normal text-muted-foreground">{brandName(p.brandId)}</span>
                      <StatusTag status={p.status} />
                      <a href={editHref("C")} className="ml-auto inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4">
                        <PencilIcon aria-hidden className="size-3.5" /> Editar produto
                      </a>
                    </div>
                  </th>
                </tr>
                {vs.map((v) => (
                  <tr key={v.id} className={`border-b border-border last:border-0 ${v.active ? "" : "text-muted-foreground"}`}>
                    <td className="p-3 pl-14">
                      {variantLabel(v)}
                      {!v.active && <span className="ml-2 text-xs">(desativada)</span>}
                    </td>
                    <td className="p-3 tabular-nums">{formatPrice(v.priceCents)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon-sm" aria-label="Diminuir" onPress={() => bump(p, v, -1)}>
                          <MinusIcon className="size-3.5" />
                        </Button>
                        <Input
                          aria-label={`Estoque de ${p.name}, ${variantLabel(v)}`}
                          inputMode="numeric"
                          value={v.stock === null ? "" : String(v.stock)}
                          placeholder="?"
                          onChange={(e) => {
                            const d = e.target.value.replace(/\D/g, "");
                            setStock(p.id, v.id, d === "" ? null : Number(d));
                            setTouched((t) => new Set([...t, v.id]));
                          }}
                          className={`h-7 w-14 bg-card text-center tabular-nums ${touched.has(v.id) ? "border-primary ring-2 ring-primary/40" : ""}`}
                        />
                        <Button variant="outline" size="icon-sm" aria-label="Aumentar" onPress={() => bump(p, v, 1)}>
                          <PlusIcon className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="p-3">
                      {p.status !== "publicado" || !v.active ? (
                        <span className="text-xs text-muted-foreground">Fora da vitrine</span>
                      ) : (v.stock ?? 0) > 0 ? (
                        <span className="text-xs font-semibold text-success">Disponível</span>
                      ) : (
                        <span className="text-xs font-semibold text-destructive">Indisponível</span>
                      )}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {touched.size > 0 && (
        <div className="sticky bottom-20 flex items-center justify-between gap-3 border-2 border-ink bg-primary p-3 text-primary-foreground">
          <span className="text-sm font-semibold">{touched.size} variações alteradas</span>
          <div className="flex gap-2">
            <Button variant="outline" onPress={() => setTouched(new Set())}>
              Descartar
            </Button>
            <Button variant="ink" onPress={() => setTouched(new Set())}>
              Salvar estoque
            </Button>
          </div>
        </div>
      )}
      <StateDump value={{ touched: [...touched], products }} />
    </div>
  );
}
