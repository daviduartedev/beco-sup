"use client";

/**
 * PROTÓTIPO DESCARTÁVEL. Três layouts para o cadastro de produto com variações.
 * A: página única com tabela de variações e coluna lateral de publicação.
 * B: assistente em etapas com gerador de combinações sabor × tamanho.
 * C: matriz sabor × tamanho com painel lateral da célula e prévia da vitrine.
 */

import { useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  EyeIcon,
  ImageIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
  WandSparklesIcon,
  XIcon,
} from "lucide-react";

import { StateDump } from "@/components/prototype/prototype-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

import {
  BrandField,
  CategoryField,
  FeaturedToggle,
  PhotoSlot,
  PublishChecklist,
  StatusTag,
  StockBadge,
  fakeUpload,
  inputClass,
} from "../_comum";
import {
  blankVariant,
  brandName,
  categoryName,
  formatPrice,
  parsePrice,
  priceInput,
  priceSummary,
  publishIssues,
  stockSummary,
  variantLabel,
  type Draft,
  type Variant,
} from "../_dados";

function useDraft(initial: Draft) {
  const [draft, setDraft] = useState<Draft>(() => structuredClone(initial));
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setVariant = (id: string, patch: Partial<Variant>) =>
    setDraft((d) => ({ ...d, variants: d.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)) }));
  const removeVariant = (id: string) => setDraft((d) => ({ ...d, variants: d.variants.filter((v) => v.id !== id) }));
  const addVariant = (v: Partial<Variant> = {}) => setDraft((d) => ({ ...d, variants: [...d.variants, blankVariant(v)] }));
  return { draft, setDraft, set, setVariant, removeVariant, addVariant };
}

function PageTitle({ draft, subtitle }: { draft: Draft; subtitle: string }) {
  return (
    <div>
      <a href="/painel/prototipo/lista" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon aria-hidden className="size-4" /> Produtos
      </a>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-headline text-4xl">{draft.id === "novo" ? "Cadastrar produto" : draft.name || "Produto sem nome"}</h1>
        <StatusTag status={draft.status} />
      </div>
      <p className="mt-2 text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function PublishActions({ draft, onStatus }: { draft: Draft; onStatus: (s: Draft["status"]) => void }) {
  const blocked = publishIssues(draft).length > 0;
  return (
    <div className="flex flex-col gap-2">
      <Button size="lg" variant="ink" className="w-full">
        <SaveIcon aria-hidden className="size-4" /> Salvar rascunho
      </Button>
      {draft.status === "publicado" ? (
        <Button size="lg" variant="outline" className="w-full" onPress={() => onStatus("oculto")}>
          Ocultar da vitrine
        </Button>
      ) : (
        <Button size="lg" className="w-full uppercase tracking-[0.06em]" isDisabled={blocked} onPress={() => onStatus("publicado")}>
          {draft.status === "oculto" ? "Republicar" : "Publicar"}
        </Button>
      )}
    </div>
  );
}

function StockInput({ value, onChange, label }: { value: number | null; onChange: (v: number | null) => void; label: string }) {
  return (
    <Input
      aria-label={label}
      inputMode="numeric"
      value={value === null ? "" : String(value)}
      placeholder="?"
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "");
        onChange(digits === "" ? null : Math.min(9999, Number(digits)));
      }}
      className={`h-control-sm w-20 bg-card text-right tabular-nums ${value === null ? "border-destructive/60" : ""}`}
    />
  );
}

function PriceInput({ value, onChange, label }: { value: number | null; onChange: (v: number | null) => void; label: string }) {
  const [text, setText] = useState(priceInput(value));
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs text-muted-foreground">R$</span>
      <Input
        aria-label={label}
        inputMode="decimal"
        value={text}
        placeholder="Consultar"
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const cents = parsePrice(text);
          onChange(cents);
          setText(priceInput(cents));
        }}
        className="h-control-sm w-28 bg-card pl-8 text-right tabular-nums"
      />
    </div>
  );
}

// ───────────────────────── Variante A ─────────────────────────

export function VariantA({ initial }: { initial: Draft }) {
  const { draft, set, setVariant, removeVariant, addVariant } = useDraft(initial);
  const summary = stockSummary(draft.variants);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle draft={draft} subtitle="Tudo numa página. As variações ficam numa tabela editável logo abaixo dos dados do produto." />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 md:p-6">
            <h2 className="font-headline text-2xl">Produto</h2>
            <div className="flex flex-col gap-2">
              <Label htmlFor="a-nome">Nome</Label>
              <Input id="a-nome" value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: Whey Protein Concentrado" className={inputClass} />
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <BrandField value={draft.brandId} onChange={(v) => set("brandId", v)} />
              <CategoryField value={draft.categoryId} onChange={(v) => set("categoryId", v)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="a-desc">Descrição (opcional)</Label>
              <Textarea id="a-desc" value={draft.description} onChange={(e) => set("description", e.target.value)} rows={3} className="bg-card" />
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 md:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-headline text-2xl">Variações</h2>
                <p className="text-sm text-muted-foreground">
                  {summary.active} ativas · {summary.total} unidades em estoque
                  {summary.zeroed > 0 && ` · ${summary.zeroed} zeradas`}
                </p>
              </div>
              <Button variant="accent" onPress={() => addVariant()}>
                <PlusIcon aria-hidden className="size-4" /> Adicionar variação
              </Button>
            </div>

            <div className="-mx-5 overflow-x-auto md:mx-0">
              <table className="w-full min-w-[44rem] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs tracking-[0.06em] text-muted-foreground uppercase">
                    <th className="py-2 pr-2 pl-5 font-semibold md:pl-0">Foto</th>
                    <th className="px-2 py-2 font-semibold">Sabor</th>
                    <th className="px-2 py-2 font-semibold">Tamanho</th>
                    <th className="px-2 py-2 font-semibold">Preço</th>
                    <th className="px-2 py-2 font-semibold">Estoque</th>
                    <th className="px-2 py-2 font-semibold">Ativa</th>
                    <th className="py-2 pr-5 pl-2 md:pr-0" />
                  </tr>
                </thead>
                <tbody>
                  {draft.variants.map((v) => (
                    <tr key={v.id} className={`border-b border-border last:border-0 ${v.active ? "" : "opacity-55"}`}>
                      <td className="py-2 pr-2 pl-5 md:pl-0">
                        <PhotoSlot
                          size="sm"
                          src={v.photo}
                          label={`Foto de ${variantLabel(v)}`}
                          onPick={() => setVariant(v.id, { photo: fakeUpload([draft.cover]) })}
                          onRemove={() => setVariant(v.id, { photo: null })}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Input aria-label="Sabor" value={v.flavor} onChange={(e) => setVariant(v.id, { flavor: e.target.value })} placeholder="Sem sabor" className="h-control-sm bg-card" />
                      </td>
                      <td className="px-2 py-2">
                        <Input aria-label="Tamanho" value={v.size} onChange={(e) => setVariant(v.id, { size: e.target.value })} placeholder="900 g" className="h-control-sm w-28 bg-card" />
                      </td>
                      <td className="px-2 py-2">
                        <PriceInput label="Preço" value={v.priceCents} onChange={(p) => setVariant(v.id, { priceCents: p })} />
                      </td>
                      <td className="px-2 py-2">
                        <StockInput label="Estoque" value={v.stock} onChange={(s) => setVariant(v.id, { stock: s })} />
                      </td>
                      <td className="px-2 py-2">
                        <input type="checkbox" aria-label="Variação ativa" checked={v.active} onChange={(e) => setVariant(v.id, { active: e.target.checked })} className="size-4 accent-primary" />
                      </td>
                      <td className="py-2 pr-5 pl-2 text-right md:pr-0">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon-sm" aria-label="Duplicar" onPress={() => addVariant({ flavor: v.flavor, size: v.size, priceCents: v.priceCents, photo: v.photo })}>
                            <CopyIcon className="size-4" />
                          </Button>
                          <Button variant="ghost" size="icon-sm" aria-label="Excluir variação" onPress={() => removeVariant(v.id)}>
                            <Trash2Icon className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground">
              Preço vazio mostra “Consulte o preço”. Estoque 0 mostra “Indisponível”. Foto da variação é opcional; sem ela, a vitrine usa a capa.
            </p>
          </section>
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
          <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
            <h2 className="font-headline text-2xl">Publicação</h2>
            <PublishChecklist draft={draft} />
            <PublishActions draft={draft} onStatus={(s) => set("status", s)} />
          </section>
          <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
            <h2 className="font-headline text-2xl">Fotos</h2>
            <PhotoSlot src={draft.cover} label="Enviar foto de capa" onPick={() => set("cover", fakeUpload([]))} onRemove={() => set("cover", null)} />
            <div className="grid grid-cols-4 gap-2">
              {draft.gallery.map((src, i) => (
                <PhotoSlot key={src + i} size="lg" src={src} label="foto adicional" onPick={() => {}} onRemove={() => set("gallery", draft.gallery.filter((_, j) => j !== i))} />
              ))}
              <PhotoSlot size="lg" src={null} label="Adicionar" onPick={() => set("gallery", [...draft.gallery, fakeUpload([draft.cover, ...draft.gallery])])} />
            </div>
          </section>
          <FeaturedToggle value={draft.featured} onChange={(v) => set("featured", v)} />
        </aside>
      </div>
      <StateDump value={draft} />
    </div>
  );
}

// ───────────────────────── Variante B ─────────────────────────

const steps = ["Produto", "Fotos", "Variações", "Revisar"] as const;

function TagInput({ label, values, onChange, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [text, setText] = useState("");
  const commit = () => {
    const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) onChange([...new Set([...values, ...parts])]);
    setText("");
  };
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div className="flex min-h-control flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card p-1.5">
        {values.map((v) => (
          <span key={v} className="inline-flex h-7 items-center gap-1 rounded-sm bg-ink px-2 text-sm text-ink-foreground">
            {v}
            <button type="button" aria-label={`Remover ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>
              <XIcon className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            }
          }}
          onBlur={commit}
          placeholder={values.length ? "" : placeholder}
          className="min-w-32 flex-1 bg-transparent px-1 text-sm outline-none"
        />
      </div>
    </div>
  );
}

export function VariantB({ initial }: { initial: Draft }) {
  const { draft, setDraft, set, setVariant, removeVariant } = useDraft(initial);
  const [step, setStep] = useState(0);
  const [flavors, setFlavors] = useState(() => [...new Set(initial.variants.map((v) => v.flavor).filter(Boolean))]);
  const [sizes, setSizes] = useState(() => [...new Set(initial.variants.map((v) => v.size).filter(Boolean))]);
  const [basePrice, setBasePrice] = useState("");

  const generate = () => {
    const fl = flavors.length ? flavors : [""];
    const sz = sizes.length ? sizes : [""];
    setDraft((d) => {
      const keep = new Map(d.variants.map((v) => [`${v.flavor}|${v.size}`, v]));
      const variants = fl.flatMap((flavor) =>
        sz.map((size) => keep.get(`${flavor}|${size}`) ?? blankVariant({ flavor, size, priceCents: parsePrice(basePrice) })),
      );
      return { ...d, variants };
    });
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <PageTitle draft={draft} subtitle="Um passo de cada vez. As variações são geradas a partir da lista de sabores e tamanhos." />

      <ol className="grid grid-cols-4 gap-1">
        {steps.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-current={step === i ? "step" : undefined}
              className={`flex w-full flex-col items-start gap-1 border-t-4 pt-2 text-left text-sm font-semibold ${
                i < step ? "border-ink text-foreground" : i === step ? "border-primary text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              <span className="text-xs tabular-nums">Passo {i + 1}</span>
              {name}
            </button>
          </li>
        ))}
      </ol>

      <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 md:p-8">
        {step === 0 && (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-nome">Nome</Label>
              <Input id="b-nome" value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: Whey Protein Concentrado" className={inputClass} />
            </div>
            <BrandField value={draft.brandId} onChange={(v) => set("brandId", v)} />
            <CategoryField value={draft.categoryId} onChange={(v) => set("categoryId", v)} />
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-desc">Descrição (opcional)</Label>
              <Textarea id="b-desc" value={draft.description} onChange={(e) => set("description", e.target.value)} rows={4} className="bg-card" />
            </div>
            <FeaturedToggle value={draft.featured} onChange={(v) => set("featured", v)} />
          </>
        )}

        {step === 1 && (
          <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Foto de capa</span>
              <PhotoSlot src={draft.cover} label="Enviar foto de capa" onPick={() => set("cover", fakeUpload([]))} onRemove={() => set("cover", null)} />
              <p className="text-xs text-muted-foreground">Obrigatória para publicar. Prefira a embalagem de frente, com o rótulo legível.</p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Fotos adicionais (opcional)</span>
              <div className="grid grid-cols-3 gap-2">
                {draft.gallery.map((src, i) => (
                  <PhotoSlot key={src + i} src={src} label="foto adicional" onPick={() => {}} onRemove={() => set("gallery", draft.gallery.filter((_, j) => j !== i))} />
                ))}
                <PhotoSlot src={null} label="Adicionar foto" onPick={() => set("gallery", [...draft.gallery, fakeUpload([draft.cover, ...draft.gallery])])} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <TagInput label="Sabores" values={flavors} onChange={setFlavors} placeholder="Chocolate, Baunilha… (Enter)" />
              <TagInput label="Tamanhos" values={sizes} onChange={setSizes} placeholder="900 g, 1,8 kg… (Enter)" />
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="b-base">Preço inicial (opcional)</Label>
                <Input id="b-base" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} placeholder="129,90" className="h-control w-36 bg-card" />
              </div>
              <Button variant="ink" size="lg" onPress={generate}>
                <WandSparklesIcon aria-hidden className="size-4" /> Gerar {Math.max(1, flavors.length) * Math.max(1, sizes.length)} combinações
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Gerar de novo preserva as combinações que já existem. Sem sabor ou tamanho, o produto fica com uma variação única.</p>

            <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
              {draft.variants.map((v) => (
                <li key={v.id} className={`flex flex-wrap items-center gap-3 p-3 ${v.active ? "" : "opacity-55"}`}>
                  <PhotoSlot size="sm" src={v.photo} label={`Foto de ${variantLabel(v)}`} onPick={() => setVariant(v.id, { photo: fakeUpload([draft.cover]) })} onRemove={() => setVariant(v.id, { photo: null })} />
                  <span className="min-w-36 flex-1 font-semibold">{variantLabel(v)}</span>
                  <PriceInput label={`Preço de ${variantLabel(v)}`} value={v.priceCents} onChange={(p) => setVariant(v.id, { priceCents: p })} />
                  <StockInput label={`Estoque de ${variantLabel(v)}`} value={v.stock} onChange={(s) => setVariant(v.id, { stock: s })} />
                  <label className="flex items-center gap-1.5 text-xs">
                    <input type="checkbox" checked={v.active} onChange={(e) => setVariant(v.id, { active: e.target.checked })} className="size-4 accent-primary" />
                    Ativa
                  </label>
                  <Button variant="ghost" size="icon-sm" aria-label="Excluir variação" onPress={() => removeVariant(v.id)}>
                    <Trash2Icon className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}

        {step === 3 && (
          <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
            <PhotoSlot src={draft.cover} label="Sem capa" onPick={() => setStep(1)} />
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                {brandName(draft.brandId) || "Sem marca"} · {categoryName(draft.categoryId) || "Sem categoria"}
              </p>
              <h2 className="font-headline text-3xl">{draft.name || "Sem nome"}</h2>
              <p className="text-xl font-bold">{priceSummary(draft.variants)}</p>
              <ul className="flex flex-wrap gap-1.5">
                {draft.variants.filter((v) => v.active).map((v) => (
                  <li key={v.id} className="flex items-center gap-2 rounded-sm border border-border px-2 py-1 text-sm">
                    {variantLabel(v)} <StockBadge stock={v.stock} />
                  </li>
                ))}
              </ul>
              <div className="mt-2 rounded-md border border-border p-4">
                <PublishChecklist draft={draft} />
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="lg" isDisabled={step === 0} onPress={() => setStep((s) => s - 1)}>
          <ArrowLeftIcon aria-hidden className="size-4" /> Voltar
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="lg">
            Salvar rascunho
          </Button>
          {step < steps.length - 1 ? (
            <Button size="lg" onPress={() => setStep((s) => s + 1)}>
              Continuar <ArrowRightIcon aria-hidden className="size-4" />
            </Button>
          ) : (
            <Button size="lg" className="uppercase tracking-[0.06em]" isDisabled={publishIssues(draft).length > 0} onPress={() => set("status", "publicado")}>
              <CheckIcon aria-hidden className="size-4" /> Publicar
            </Button>
          )}
        </div>
      </div>
      <StateDump value={{ step, flavors, sizes, draft }} />
    </div>
  );
}

// ───────────────────────── Variante C ─────────────────────────

export function VariantC({ initial }: { initial: Draft }) {
  const { draft, set, setVariant, addVariant, removeVariant } = useDraft(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [newFlavor, setNewFlavor] = useState("");
  const [newSize, setNewSize] = useState("");

  const flavors = useMemo(() => [...new Set(draft.variants.map((v) => v.flavor))], [draft.variants]);
  const sizes = useMemo(() => [...new Set(draft.variants.map((v) => v.size))], [draft.variants]);
  const cell = (flavor: string, size: string) => draft.variants.find((v) => v.flavor === flavor && v.size === size);
  const current = draft.variants.find((v) => v.id === editing) ?? null;
  const summary = stockSummary(draft.variants);
  const previewVariant = draft.variants.find((v) => v.active && (v.stock ?? 0) > 0) ?? draft.variants[0];

  return (
    <div className="flex flex-col gap-6">
      <PageTitle draft={draft} subtitle="Grade de sabores por tamanhos. Cada célula é uma variação; clique para editar preço, estoque e foto." />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex flex-col gap-6">
          <section className="grid gap-4 border-b border-border pb-6 md:grid-cols-[9rem_1fr]">
            <PhotoSlot src={draft.cover} label="Foto de capa" onPick={() => set("cover", fakeUpload([]))} onRemove={() => set("cover", null)} />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor="c-nome">Nome</Label>
                <Input id="c-nome" value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: Whey Protein Concentrado" className={inputClass} />
              </div>
              <BrandField value={draft.brandId} onChange={(v) => set("brandId", v)} />
              <CategoryField value={draft.categoryId} onChange={(v) => set("categoryId", v)} />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-headline text-3xl">Estoque e preços</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {summary.total} un. · {summary.zeroed} zeradas · {summary.missing} sem estoque informado
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-background p-2 text-left text-xs tracking-[0.06em] text-muted-foreground uppercase">Sabor \ Tamanho</th>
                    {sizes.map((s) => (
                      <th key={s} className="min-w-36 border border-border bg-muted p-2 text-left font-semibold">
                        {s || "Tamanho único"}
                      </th>
                    ))}
                    <th className="border border-dashed border-input p-1">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newSize.trim()) return;
                          (flavors.length ? flavors : [""]).forEach((flavor) => addVariant({ flavor, size: newSize.trim() }));
                          setNewSize("");
                        }}
                      >
                        <Input aria-label="Novo tamanho" value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="+ Tamanho" className="h-control-sm w-28 border-0 bg-transparent" />
                      </form>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {flavors.map((f) => (
                    <tr key={f}>
                      <th className="sticky left-0 min-w-32 border border-border bg-muted p-2 text-left font-semibold">{f || "Sem sabor"}</th>
                      {sizes.map((s) => {
                        const v = cell(f, s);
                        if (!v)
                          return (
                            <td key={s} className="border border-border p-1">
                              <button type="button" onClick={() => addVariant({ flavor: f, size: s })} className="flex h-16 w-full items-center justify-center text-xs text-muted-foreground hover:bg-muted">
                                <PlusIcon className="size-4" /> Criar
                              </button>
                            </td>
                          );
                        return (
                          <td key={s} className="border border-border p-0">
                            <button
                              type="button"
                              onClick={() => setEditing(v.id)}
                              className={`flex h-16 w-full flex-col items-start justify-center gap-1 px-2 text-left outline-none hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring ${
                                !v.active ? "bg-muted text-muted-foreground line-through" : v.stock === 0 ? "bg-destructive/5" : ""
                              }`}
                            >
                              <span className="font-semibold tabular-nums">{formatPrice(v.priceCents)}</span>
                              <span className="flex items-center gap-1.5">
                                <StockBadge stock={v.stock} />
                                {v.photo && <ImageIcon aria-label="Tem foto própria" className="size-3.5 text-muted-foreground" />}
                              </span>
                            </button>
                          </td>
                        );
                      })}
                      <td />
                    </tr>
                  ))}
                  <tr>
                    <td className="border border-dashed border-input p-1">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newFlavor.trim()) return;
                          (sizes.length ? sizes : [""]).forEach((size) => addVariant({ flavor: newFlavor.trim(), size }));
                          setNewFlavor("");
                        }}
                      >
                        <Input aria-label="Novo sabor" value={newFlavor} onChange={(e) => setNewFlavor(e.target.value)} placeholder="+ Sabor" className="h-control-sm border-0 bg-transparent" />
                      </form>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground">Digite um sabor ou tamanho novo e tecle Enter para criar a linha ou coluna inteira.</p>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="c-desc">Descrição (opcional)</Label>
              <Textarea id="c-desc" value={draft.description} onChange={(e) => set("description", e.target.value)} rows={4} className="bg-card" />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Fotos adicionais</span>
              <div className="flex flex-wrap gap-2">
                {draft.gallery.map((src, i) => (
                  <PhotoSlot key={src + i} size="md" src={src} label="foto adicional" onPick={() => {}} onRemove={() => set("gallery", draft.gallery.filter((_, j) => j !== i))} />
                ))}
                <PhotoSlot size="md" src={null} label="Adicionar" onPick={() => set("gallery", [...draft.gallery, fakeUpload([draft.cover, ...draft.gallery])])} />
              </div>
              <FeaturedToggle value={draft.featured} onChange={(v) => set("featured", v)} />
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-24 xl:self-start">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            <EyeIcon aria-hidden className="size-4" /> Como aparece na vitrine
          </p>
          <article className="overflow-hidden border border-border bg-card">
            <div className="aspect-square bg-media">{(previewVariant?.photo ?? draft.cover) && <img src={previewVariant?.photo ?? draft.cover ?? ""} alt="" className="size-full object-cover" />}</div>
            <div className="flex flex-col gap-1 p-3">
              <p className="text-xs text-muted-foreground uppercase">{brandName(draft.brandId) || "Marca"}</p>
              <p className="font-bold">{draft.name || "Nome do produto"}</p>
              <p className="text-sm text-muted-foreground">
                {flavors.filter(Boolean).length} sabores · {sizes.filter(Boolean).length} tamanhos
              </p>
              <p className="text-lg font-bold">{priceSummary(draft.variants)}</p>
              <p className={`text-sm font-semibold ${summary.available ? "text-success" : "text-destructive"}`}>{summary.available ? "Disponível" : "Indisponível"}</p>
            </div>
          </article>
          <div className="rounded-md border border-border bg-card p-4">
            <PublishChecklist draft={draft} />
          </div>
          <PublishActions draft={draft} onStatus={(s) => set("status", s)} />
        </aside>
      </div>

      <Sheet isOpen={current !== null} onOpenChange={(open) => !open && setEditing(null)} side="right">
        {current && (
          <div className="flex h-full flex-col gap-5 overflow-y-auto p-5">
            <SheetHeader className="p-0">
              <SheetTitle className="font-headline text-2xl">{variantLabel(current)}</SheetTitle>
              <SheetDescription>Edite os dados desta variação.</SheetDescription>
            </SheetHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-sabor">Sabor</Label>
                <Input id="c-sabor" value={current.flavor} onChange={(e) => setVariant(current.id, { flavor: e.target.value })} className={inputClass} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-tam">Tamanho</Label>
                <Input id="c-tam" value={current.size} onChange={(e) => setVariant(current.id, { size: e.target.value })} className={inputClass} />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Preço</span>
                <PriceInput label="Preço" value={current.priceCents} onChange={(p) => setVariant(current.id, { priceCents: p })} />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Estoque</span>
                <StockInput label="Estoque" value={current.stock} onChange={(s) => setVariant(current.id, { stock: s })} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Foto desta variação (opcional)</span>
              <div className="w-40">
                <PhotoSlot src={current.photo} label="Enviar foto" onPick={() => setVariant(current.id, { photo: fakeUpload([draft.cover]) })} onRemove={() => setVariant(current.id, { photo: null })} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={current.active} onChange={(e) => setVariant(current.id, { active: e.target.checked })} className="size-4 accent-primary" />
              Variação ativa (desmarque para tirar da vitrine sem excluir)
            </label>
            <div className="mt-auto flex justify-between gap-2">
              <Button
                variant="destructive"
                onPress={() => {
                  removeVariant(current.id);
                  setEditing(null);
                }}
              >
                <Trash2Icon aria-hidden className="size-4" /> Excluir
              </Button>
              <Button onPress={() => setEditing(null)}>Concluir</Button>
            </div>
          </div>
        )}
      </Sheet>
      <StateDump value={draft} />
    </div>
  );
}
