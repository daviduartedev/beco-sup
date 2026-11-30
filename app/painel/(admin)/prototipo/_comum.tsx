"use client";

/** PROTÓTIPO DESCARTÁVEL. Peças pequenas reaproveitadas pelas variantes. */

import { useState } from "react";
import { CircleAlertIcon, CircleCheckIcon, ImagePlusIcon, PlusIcon, StarIcon, XIcon } from "lucide-react";
import { Label as AriaLabel } from "react-aria-components";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";

import { brands, categories, photoLibrary, publishIssues, statusLabel, type Draft, type Status } from "./_dados";

export const inputClass = "h-control bg-card";

export function BrandField({ value, onChange }: { value: string | null; onChange: (id: string) => void }) {
  const [list, setList] = useState(brands);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  if (creating) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Nova marca</span>
        <div className="flex gap-2">
          <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da marca" className={inputClass} />
          <Button
            className="h-control"
            onPress={() => {
              if (!name.trim()) return;
              const id = `m-${list.length}`;
              setList([...list, { id, name: name.trim() }]);
              brands.push({ id, name: name.trim() });
              onChange(id);
              setCreating(false);
              setName("");
            }}
          >
            Criar
          </Button>
          <Button variant="outline" className="h-control" onPress={() => setCreating(false)}>
            Cancelar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Select
      selectedKey={value}
      onSelectionChange={(key) => (key === "__nova" ? setCreating(true) : onChange(String(key)))}
      placeholder="Escolha a marca"
      className="flex w-full flex-col gap-2"
    >
      <AriaLabel className="text-sm font-medium">Marca</AriaLabel>
      <SelectTrigger className={inputClass}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {list.map((b) => (
          <SelectItem key={b.id} id={b.id}>
            {b.name}
          </SelectItem>
        ))}
        <SelectSeparator />
        <SelectItem id="__nova" textValue="Cadastrar nova marca">
          <PlusIcon aria-hidden className="size-4" /> Cadastrar nova marca
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

export function CategoryField({ value, onChange }: { value: string | null; onChange: (id: string) => void }) {
  return (
    <Select selectedKey={value} onSelectionChange={(key) => onChange(String(key))} placeholder="Escolha a categoria" className="flex w-full flex-col gap-2">
      <AriaLabel className="text-sm font-medium">Categoria</AriaLabel>
      <SelectTrigger className={inputClass}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {categories.map((c) => (
          <SelectItem key={c.id} id={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Simula o envio: escolhe a próxima foto da biblioteca de testes. */
export function fakeUpload(taken: (string | null)[]) {
  return photoLibrary.find((p) => !taken.includes(p)) ?? photoLibrary[0];
}

export function PhotoSlot({
  src,
  label,
  onPick,
  onRemove,
  size = "lg",
}: {
  src: string | null;
  label: string;
  onPick: () => void;
  onRemove?: () => void;
  size?: "sm" | "md" | "lg";
}) {
  const box = size === "lg" ? "aspect-square w-full" : size === "md" ? "size-24" : "size-12";
  if (!src) {
    return (
      <button
        type="button"
        onClick={onPick}
        className={`${box} grid place-items-center gap-1 rounded-md border-2 border-dashed border-input bg-card p-2 text-center text-xs text-muted-foreground outline-none hover:border-primary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring`}
      >
        <ImagePlusIcon aria-hidden className={size === "sm" ? "size-4" : "size-6"} />
        {size !== "sm" && <span>{label}</span>}
        {size === "sm" && <span className="sr-only">{label}</span>}
      </button>
    );
  }
  return (
    <div className={`${box} group relative overflow-hidden rounded-md border border-border bg-media`}>
      <img src={src} alt="" className="size-full object-cover" />
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remover ${label}`}
          className="absolute top-1 right-1 grid size-6 place-items-center rounded-sm bg-ink/80 text-ink-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function PublishChecklist({ draft }: { draft: Draft }) {
  const issues = publishIssues(draft);
  if (issues.length === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <CircleCheckIcon aria-hidden className="size-4" /> Pronto para publicar
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-semibold">Para publicar falta:</p>
      <ul className="flex flex-col gap-1">
        {issues.map((issue) => (
          <li key={issue} className="flex items-start gap-2 text-sm text-muted-foreground">
            <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
            {issue}
          </li>
        ))}
      </ul>
    </div>
  );
}

const statusStyle: Record<Status, string> = {
  publicado: "border-success/40 bg-success/10 text-success",
  rascunho: "border-border bg-muted text-muted-foreground",
  oculto: "border-ink/30 bg-primary text-primary-foreground",
};

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-sm border px-2 text-xs font-bold tracking-[0.08em] uppercase ${statusStyle[status]}`}>
      {statusLabel[status]}
    </span>
  );
}

export function FeaturedToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-md border border-border bg-card p-3">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-primary" />
      <span>
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          <StarIcon aria-hidden className="size-4" /> Destacar na vitrine
        </span>
        <span className="text-xs text-muted-foreground">Produtos destacados aparecem primeiro.</span>
      </span>
    </label>
  );
}

export function StockBadge({ stock }: { stock: number | null }) {
  if (stock === null) return <span className="text-xs font-semibold text-destructive">Sem estoque informado</span>;
  if (stock === 0) return <span className="rounded-sm bg-destructive/10 px-1.5 py-0.5 text-xs font-semibold text-destructive">Zerado</span>;
  return <span className="rounded-sm bg-success/10 px-1.5 py-0.5 text-xs font-semibold text-success tabular-nums">{stock} un.</span>;
}
