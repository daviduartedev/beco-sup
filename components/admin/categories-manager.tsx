"use client";

import { useRef, useState } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { createCategory, deleteCategory, renameCategory } from "@/app/painel/actions";
import { useFormAction } from "@/components/admin/use-form-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminCategory } from "@/lib/admin-types";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

export function CategoriesManager({ categories }: { categories: AdminCategory[] }) {
  const [createState, create, creating] = useFormAction(async (prev, form) => {
    const result = await createCategory(prev, form);
    const input = document.getElementById("nova-categoria-nome") as HTMLInputElement | null;
    if (result.success && input) input.value = "";
    return result;
  }, { pendingMessage: "Criando categoria..." });

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-labelledby="lista-categorias" className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <h2 id="lista-categorias" className="sr-only">
          Categorias cadastradas
        </h2>
        {categories.length === 0 ? (
          <p className="p-6 text-muted-foreground">Nenhuma categoria ainda. Use o formulário para criar a primeira.</p>
        ) : (
          <ul className="divide-y divide-border">
            {categories.map((category) => (
              <CategoryRow key={category.id} category={category} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="nova-categoria" className="order-first h-fit rounded-xl border border-border bg-card p-5 shadow-card lg:sticky lg:top-24 lg:order-last md:p-6">
        <h2 id="nova-categoria" className="font-headline text-xl">
          Nova categoria
        </h2>
        <form onSubmit={create} className="mt-4 flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-2">
            <Label htmlFor="nova-categoria-nome">Nome</Label>
            <Input
              id="nova-categoria-nome"
              name="name"
              maxLength={60}
              placeholder="Termogênicos"
              className="h-control bg-card"
              aria-invalid={Boolean(createState.fieldErrors?.name)}
              aria-describedby={createState.fieldErrors?.name ? "nova-categoria-erro" : undefined}
            />
            {createState.fieldErrors?.name && (
              <p id="nova-categoria-erro" className="text-sm text-destructive">
                {createState.fieldErrors.name}
              </p>
            )}
            {createState.error && <p className="text-sm text-destructive">{createState.error}</p>}
          </div>
          <Button type="submit" size="lg" isDisabled={creating}>
            <PlusIcon aria-hidden className="size-4" />
            {creating ? "Criando..." : "Criar categoria"}
          </Button>
        </form>
      </section>
    </div>
  );
}

function CategoryRow({ category }: { category: AdminCategory }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const removeRef = useRef<HTMLFormElement>(null);
  const [renameState, rename, renaming] = useFormAction(async (prev, form) => {
    const result = await renameCategory(prev, form);
    if (result.success) setEditing(false);
    return result;
  }, { pendingMessage: "Renomeando categoria..." });
  const [, remove, removing] = useFormAction(deleteCategory, { pendingMessage: "Excluindo categoria..." });
  const inputId = `categoria-${category.id}`;

  return (
    <li className="flex flex-col gap-2 p-4">
      {editing ? (
        <form onSubmit={rename} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="id" value={category.id} />
          <div className="flex min-w-48 flex-1 flex-col gap-1.5">
            <Label htmlFor={inputId}>Novo nome de “{category.name}”</Label>
            <Input id={inputId} name="name" defaultValue={category.name} maxLength={60} autoFocus disabled={renaming} aria-invalid={Boolean(renameState.error || renameState.fieldErrors)} aria-describedby={renameState.error ? `${inputId}-erro` : undefined} className="h-control-sm bg-card" />
            {renameState.error && <p id={`${inputId}-erro`} className="text-sm text-destructive">{renameState.error}</p>}
          </div>
          <Button type="submit" isDisabled={renaming}>
            {renaming ? "Salvando..." : "Salvar"}
          </Button>
          <Button variant="ghost" isDisabled={renaming} onPress={() => setEditing(false)}>
            Cancelar
          </Button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-bold">{category.name}</p>
            <p className="text-sm text-muted-foreground">
              {category.productCount === 0
                ? "Sem produtos"
                : category.productCount === 1
                  ? "1 produto"
                  : `${category.productCount} produtos`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-border" onPress={() => setEditing(true)} aria-label={`Renomear ${category.name}`}>
              <PencilIcon aria-hidden className="size-4" />
              Renomear
            </Button>
            <form ref={removeRef} onSubmit={remove}>
              <input type="hidden" name="id" value={category.id} />
              <Button
                type="button"
                variant="destructive"
                isDisabled={removing || category.productCount > 0}
                onPress={() => setConfirming(true)}
                aria-label={`Excluir ${category.name}`}
                aria-describedby={category.productCount > 0 ? `${inputId}-uso` : undefined}
              >
                <Trash2Icon aria-hidden className="size-4" />
                Excluir
              </Button>
            </form>
          </div>
        </div>
      )}
      {category.productCount > 0 && !editing && (
        <p id={`${inputId}-uso`} className="text-xs text-muted-foreground">
          Para excluir, mova os produtos desta categoria para outra ou exclua os cadastros primeiro.
        </p>
      )}
      <ConfirmationDialog isOpen={confirming} onOpenChange={setConfirming} title="Excluir categoria?" description={`A categoria “${category.name}” será removida da loja. Esta ação não pode ser desfeita.`} confirmLabel={removing ? "Excluindo..." : "Excluir categoria"} pending={removing} onConfirm={() => removeRef.current?.requestSubmit()} />
    </li>
  );
}
