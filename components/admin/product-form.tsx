"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { CheckIcon, CircleIcon, ImagePlusIcon, Trash2Icon } from "lucide-react";
import { Radio, RadioGroup, Label as AriaLabel, type Key } from "react-aria-components";

import { deleteProduct, saveProduct } from "@/app/painel/actions";
import { useFormAction } from "@/components/admin/use-form-action";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AdminProduct } from "@/lib/admin-types";
import { mediaUrl } from "@/lib/media";
import { ToastNotice } from "@/components/feedback/toast-notice";
import { notify, type NotificationKind } from "@/lib/notifications";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { UnsavedChangesGuard } from "@/components/admin/unsaved-changes-guard";
import { MB, type UploadLimits } from "@/lib/upload-limits";

type Props = {
  product?: AdminProduct;
  categories: { id: string; name: string }[];
  notice?: { kind: NotificationKind; text: string; queryKey?: string };
  limits: UploadLimits;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

function priceText(cents: number | null | undefined) {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

const inputClass = "h-control bg-background";

function formSnapshot(form: HTMLFormElement) {
  return JSON.stringify([...new FormData(form)].filter(([key, value]) => key !== "updated_at" && key !== "id" && !(value instanceof File && value.size === 0)).map(([key, value]) => [key, value instanceof File ? [value.name, value.size, value.lastModified, value.type] : value]));
}

function imageError(files: File[], limits: UploadLimits) {
  if (files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > limits.fileMb * MB)) return `Envie JPG, PNG ou WebP com até ${limits.fileMb} MB por foto.`;
  if (files.reduce((sum, file) => sum + file.size, 0) > limits.totalMb * MB) return `Envie até ${limits.totalMb} MB de fotos por vez.`;
}

export function ProductForm({ product, categories, notice, limits }: Props) {
  const [state, onSubmit, pending] = useFormAction(saveProduct);
  const [initialized, setInitialized] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [galleryNames, setGalleryNames] = useState<string[]>([]);
  const [category, setCategory] = useState<Key | null>(product?.categoryId ?? null);
  const [availability, setAvailability] = useState(product?.availability ?? "");
  const statusRef = useRef<HTMLDivElement>(null);
  const baseline = useRef<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<Record<string, string | undefined>>({});
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const errors = { ...state.fieldErrors, ...uploadErrors };
  const syncForm = useCallback(() => {
    if (!initialized) return;
    const form = formRef.current;
    if (!form) return;
    const snapshot = formSnapshot(form);
    baseline.current ??= snapshot;
    setDirty(snapshot !== baseline.current);
    const data = new FormData(form);
    const cover = data.get("cover");
    setReady({ name: Boolean(String(data.get("name") ?? "").trim()), brand: Boolean(String(data.get("brand") ?? "").trim()), category_id: Boolean(data.get("category_id")), cover: Boolean(product?.coverPath || cover instanceof File && cover.size), availability: Boolean(data.get("availability")) });
  }, [initialized, product?.coverPath]);

  useEffect(() => { setInitialized(true); }, []);
  useLayoutEffect(() => { syncForm(); }, [category, availability, syncForm]);

  useEffect(() => {
    const invalid = Object.keys(state.fieldErrors ?? {})[0];
    if (invalid) document.getElementById(invalid)?.focus();
    else if (state.error) statusRef.current?.focus();
    // Depois de salvar, as fotos enviadas passam a vir do servidor.
    if (state.saved) {
      setCoverPreview(null);
      setGalleryNames([]);
      setUploadErrors({});
      formRef.current?.querySelectorAll<HTMLInputElement>('input[type="file"], input[name="remove_image"]').forEach((input) => {
        if (input.type === "file") input.value = "";
        else input.checked = false;
      });
      if (formRef.current) baseline.current = formSnapshot(formRef.current);
      syncForm();
    }
  }, [state, syncForm]);

  useEffect(() => {
    function saveShortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s" || event.isComposing || document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      event.preventDefault();
      if (pending) return;
      const button = document.querySelector<HTMLButtonElement>('button[form="product-form"][value="salvar"]');
      if (button && !button.disabled) formRef.current?.requestSubmit(button);
    }
    document.addEventListener("keydown", saveShortcut);
    return () => document.removeEventListener("keydown", saveShortcut);
  }, [pending]);

  useEffect(() => () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  const status = product?.status;
  const describedBy = (key: string) => (errors[key] ? `${key}-erro` : undefined);

  function submitProduct(event: FormEvent<HTMLFormElement>) {
    const uploads = [...new FormData(event.currentTarget).values()].filter((value): value is File => value instanceof File);
    if (uploads.reduce((sum, file) => sum + file.size, 0) > limits.totalMb * MB) {
      event.preventDefault();
      notify.warning(`Envie até ${limits.totalMb} MB de fotos por vez. Reduza a seleção e tente novamente.`, "limite-fotos");
      statusRef.current?.focus();
      return;
    }
    onSubmit(event);
  }

  return (
    <div className="flex flex-col gap-6 pb-24 lg:pb-0">
      <UnsavedChangesGuard dirty={dirty} pending={pending} />
      {notice && <ToastNotice kind={notice.kind} message={notice.text} queryKey={notice.queryKey} />}
      {state.error && <p ref={statusRef} tabIndex={-1} className={`rounded-lg border bg-card p-4 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring ${state.notificationKind === "warning" ? "border-warning/40" : "border-destructive/30"}`}>{state.error}</p>}

      <form id="product-form" ref={formRef} onSubmit={submitProduct} onChange={syncForm} onKeyDown={(event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing || !(event.target instanceof HTMLInputElement) || ["file", "radio", "checkbox", "button", "submit"].includes(event.target.type)) return;
        event.preventDefault();
        const saveButton = document.querySelector<HTMLButtonElement>('button[form="product-form"][value="salvar"]');
        if (saveButton && !saveButton.disabled) formRef.current?.requestSubmit(saveButton);
      }} noValidate aria-busy={pending || !initialized} className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <fieldset disabled={pending || !initialized} className="contents">
        <legend className="sr-only">Cadastro do produto</legend>
        {product && <input type="hidden" name="id" value={product.id} />}
        {product && <input type="hidden" name="updated_at" value={product.updatedAt} />}

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="dados" className="rounded-xl border border-border bg-card p-5 shadow-card md:p-6">
            <h2 id="dados" className="font-headline text-xl">
              Dados do produto
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">Nome, marca e categoria são necessários para salvar. Tamanho, sabor e descrição são opcionais.</p>
            <div className="mt-5 grid min-w-0 grid-cols-1 gap-x-3 gap-y-5 md:grid-cols-2">
              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" name="name" defaultValue={product?.name} required maxLength={120} placeholder="Whey concentrado" className={inputClass} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} />
                <FieldError id="name-erro" message={errors.name} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="brand">Marca</Label>
                <Input id="brand" name="brand" defaultValue={product?.brand} required maxLength={80} className={inputClass} aria-invalid={Boolean(errors.brand)} aria-describedby={describedBy("brand")} />
                <FieldError id="brand-erro" message={errors.brand} />
              </div>
              <Select
                name="category_id"
                selectedKey={category}
                onSelectionChange={setCategory}
                placeholder="Escolha uma categoria"
                isInvalid={Boolean(errors.category_id)}
                className="flex min-w-0 w-full flex-col gap-2"
              >
                <AriaLabel className="text-sm font-medium">Categoria</AriaLabel>
                <SelectTrigger id="category_id" aria-describedby={describedBy("category_id")} className="h-control bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((item) => (
                    <SelectItem key={item.id} id={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
                <FieldError id="category_id-erro" message={errors.category_id} />
              </Select>
              <div className="flex flex-col gap-2">
                <Label htmlFor="size">Tamanho</Label>
                <Input id="size" name="size" defaultValue={product?.size ?? ""} maxLength={40} placeholder="900 g ou 60 cápsulas" className={inputClass} aria-invalid={Boolean(errors.size)} aria-describedby={describedBy("size")} />
                <FieldError id="size-erro" message={errors.size} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="flavor">Sabor</Label>
                <Input id="flavor" name="flavor" defaultValue={product?.flavor ?? ""} maxLength={60} placeholder="Opcional" className={inputClass} aria-invalid={Boolean(errors.flavor)} aria-describedby={describedBy("flavor")} />
                <FieldError id="flavor-erro" message={errors.flavor} />
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea id="description" name="description" defaultValue={product?.description ?? ""} rows={4} maxLength={2000} placeholder="Opcional" className="bg-card" aria-invalid={Boolean(errors.description)} aria-describedby={describedBy("description")} />
                <FieldError id="description-erro" message={errors.description} />
              </div>
            </div>
          </section>

          <section aria-labelledby="fotos" className="rounded-xl border border-border bg-card p-5 shadow-card md:p-6">
            <h2 id="fotos" className="font-headline text-xl">
              Fotos
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">JPG, PNG ou WebP com até {limits.fileMb} MB por foto e {limits.totalMb} MB por envio. Prefira fotos reais da embalagem e do rótulo.</p>

            <div className="mt-5 grid min-w-0 grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <div className="aspect-square overflow-hidden rounded-md border border-border bg-media">
                {coverPreview || product?.coverPath ? (
                  <img src={coverPreview ?? mediaUrl(product!.coverPath!)} alt="Prévia da foto de capa" className="size-full object-cover" />
                ) : (
                  <span className="grid size-full place-items-center p-3 text-center text-sm text-muted-foreground">Sem foto de capa</span>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="cover">{product?.coverPath ? "Trocar foto de capa" : "Foto de capa"}</Label>
                <input
                  id="cover"
                  name="cover"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-invalid={Boolean(errors.cover)}
                  aria-describedby={describedBy("cover")}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    const error = imageError(file ? [file] : [], limits);
                    setUploadErrors((previous) => ({ ...previous, cover: error }));
                    if (error) {
                      event.currentTarget.value = "";
                      setCoverPreview(null);
                      notify.warning(error, "foto-invalida");
                      return;
                    }
                    setCoverPreview(file ? URL.createObjectURL(file) : null);
                  }}
                  className="block min-w-0 w-full max-w-full text-sm text-muted-foreground file:mr-3 file:h-control-sm file:cursor-pointer file:rounded-md file:border file:border-ink file:bg-transparent file:px-4 file:font-semibold file:text-foreground hover:file:bg-primary"
                />
                <FieldError id="cover-erro" message={errors.cover} />
                <p className="text-xs text-muted-foreground">Obrigatória para publicar. Aparece no card da vitrine.</p>
                {coverPreview && <Button variant="ghost" onPress={() => { const input = document.getElementById("cover") as HTMLInputElement; input.value = ""; setCoverPreview(null); syncForm(); }}>Cancelar seleção da capa</Button>}
              </div>
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-sm font-semibold">Fotos adicionais</h3>
              {product?.images.length ? (
                <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {product.images.map((image, index) => (
                    <li key={image.id} className="flex flex-col gap-1.5">
                      <img src={mediaUrl(image.path)} alt={`Foto adicional ${index + 1}`} className="aspect-square w-full rounded-md border border-border bg-media object-cover" />
                      <label className="flex min-h-control cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                        <input type="checkbox" name="remove_image" value={image.id} className="size-4 accent-[var(--destructive)]" />
                        Remover
                      </label>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">Nenhuma foto adicional.</p>
              )}
              <label htmlFor="gallery" className={`${buttonVariants({ variant: "outline" })} mt-4 border-border has-focus-visible:ring-3 has-focus-visible:ring-ring`}>
                <ImagePlusIcon aria-hidden className="size-4" />
                Adicionar fotos
              <input
                id="gallery"
                name="gallery"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-invalid={Boolean(errors.gallery)}
                aria-describedby={describedBy("gallery")}
                onChange={(event) => {
                  const files = [...(event.currentTarget.files ?? [])];
                  const error = imageError(files, limits);
                  setUploadErrors((previous) => ({ ...previous, gallery: error }));
                  if (error) { event.currentTarget.value = ""; setGalleryNames([]); notify.warning(error, "foto-invalida"); return; }
                  setGalleryNames(files.map((file) => file.name));
                }}
              />
              </label>
              {galleryNames.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">Para enviar: {galleryNames.join(", ")}</p>
              )}
              <FieldError id="gallery-erro" message={errors.gallery} />
            </div>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
          <section aria-labelledby="venda" className="rounded-xl border border-border bg-card p-5 shadow-card md:p-6">
            <h2 id="venda" className="font-headline text-xl">
              Venda
            </h2>
            <div className="mt-5 flex flex-col gap-2">
              <Label htmlFor="price">Preço (R$)</Label>
              <Input id="price" name="price" inputMode="decimal" defaultValue={priceText(product?.priceCents)} placeholder="129,90" className={inputClass} aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? "price-erro" : "price-ajuda"} />
              <FieldError id="price-erro" message={errors.price} />
              <p id="price-ajuda" className="text-xs text-muted-foreground">
                Opcional. Sem preço, a vitrine mostra “Consulte o preço”.
              </p>
            </div>

            <RadioGroup
              id="availability"
              name="availability"
              value={availability}
              onChange={setAvailability}
              isInvalid={Boolean(errors.availability)}
              className="mt-6 flex flex-col gap-2"
            >
              <AriaLabel className="text-sm font-medium">Disponibilidade</AriaLabel>
              {[
                { value: "disponivel", label: "Disponível", hint: "Pode ser adicionado ao carrinho." },
                { value: "indisponivel", label: "Indisponível", hint: "Continua na vitrine com “Perguntar sobre reposição”." },
              ].map((option) => (
                <Radio
                  key={option.value}
                  value={option.value}
                  className="group flex cursor-pointer items-start gap-3 rounded-md border border-border p-3 outline-none data-focus-visible:ring-3 data-focus-visible:ring-ring/50 data-selected:border-ink data-selected:bg-accent"
                >
                  <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-input group-data-selected:border-primary group-data-selected:bg-primary">
                    <span className="size-1.5 rounded-full bg-primary-foreground opacity-0 group-data-selected:opacity-100" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">{option.hint}</span>
                  </span>
                </Radio>
              ))}
              <FieldError id="availability-erro" message={errors.availability} />
            </RadioGroup>
          </section>

          <section aria-labelledby="publicacao" className="order-first rounded-xl border border-border bg-card p-5 shadow-card md:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="publicacao" className="font-headline text-xl">
                Publicação
              </h2>
              {status && <StatusBadge status={status} />}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {status === "publicado"
                ? "Visível na vitrine. Ocultar tira o produto da vitrine e mantém o cadastro."
                : status === "oculto"
                  ? "Fora da vitrine. Publique de novo quando quiser."
                  : "Rascunhos ficam fora da vitrine. Para publicar: nome, marca, categoria, foto de capa e disponibilidade."}
            </p>
            <p role="status" className="mt-3 text-sm font-semibold">{!initialized ? "Carregando formulário..." : pending ? "Salvando alterações..." : dirty ? "Alterações não salvas" : product ? "Alterações salvas" : "Novo produto"}</p>
            {status !== "publicado" && <div className="mt-4 border-t border-border pt-4">
              <p className="text-sm font-semibold">Para publicar: {Object.values(ready).filter(Boolean).length} de 5 itens prontos</p>
              <ul aria-label="Requisitos para publicar" className="mt-2 flex flex-col gap-1.5 text-sm">
                {[["name", "Nome"], ["brand", "Marca"], ["category_id", "Categoria"], ["cover", "Foto de capa"], ["availability", "Disponibilidade"]].map(([key, label]) => <li key={key} className="flex items-center gap-2">{ready[key] ? <CheckIcon aria-hidden className="size-4 text-success" /> : <CircleIcon aria-hidden className="size-4 text-muted-foreground" />}<span>{label}<span className="sr-only">{ready[key] ? ": preenchido" : ": falta preencher"}</span></span></li>)}
              </ul>
            </div>}
            <div className="mt-5 hidden flex-col gap-2 lg:flex">
              <ProductActions status={status} pending={pending} ready={initialized} existing={Boolean(product)} />
            </div>
            <p className="mt-3 hidden text-xs text-muted-foreground lg:block">Ctrl / ⌘ + S salva sem mudar a publicação.</p>
          </section>
        </aside>
        </fieldset>
      </form>

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-border bg-card px-gutter pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden" aria-label="Ações do produto">
        <ProductActions status={status} pending={pending} ready={initialized} existing={Boolean(product)} />
      </div>

      {product && <DeleteProduct id={product.id} name={product.name} />}
    </div>
  );
}

function ProductActions({ status, pending, ready, existing }: { status?: AdminProduct["status"]; pending: boolean; ready: boolean; existing: boolean }) {
  const published = status === "publicado";
  const primaryLabel = published ? "Salvar alterações" : status === "oculto" ? "Publicar de novo" : existing ? "Publicar" : "Salvar e publicar";
  const secondaryLabel = published ? "Ocultar da vitrine" : status === "oculto" ? "Salvar alterações" : "Salvar rascunho";
  return (
    <>
      <button form="product-form" type="submit" name="intent" value={published ? "salvar" : "publicar"} disabled={pending || !ready} className={`${buttonVariants({ size: "lg" })} whitespace-normal text-center`}>
        {pending ? "Salvando..." : primaryLabel}
      </button>
      <button form="product-form" type="submit" name="intent" value={published ? "ocultar" : "salvar"} disabled={pending || !ready} className={`${buttonVariants({ size: "lg", variant: "outline" })} whitespace-normal border-border text-center`}>
        {secondaryLabel}
      </button>
    </>
  );
}

function DeleteProduct({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [, remove, removing] = useFormAction(async () => { await deleteProduct(id); return {}; }, { pendingMessage: "Excluindo produto..." });
  return (
    <section aria-labelledby="excluir" className="rounded-lg border border-destructive/30 p-5 md:p-6">
      <h2 id="excluir" className="text-base font-bold">
        Excluir produto
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Apaga o cadastro e as fotos de “{name}”. Para só tirar da vitrine, use Ocultar.
      </p>
      <form ref={formRef} onSubmit={remove} data-ignore-unsaved />
      <ConfirmationDialog isOpen={confirming} onOpenChange={setConfirming} title="Excluir produto?" description={`O cadastro e as fotos de “${name}” serão apagados. Esta ação não pode ser desfeita. Para apenas retirar da vitrine, cancele e use Ocultar.`} confirmLabel={removing ? "Excluindo..." : "Excluir definitivamente"} pending={removing} onConfirm={() => formRef.current?.requestSubmit()} />
        <Button variant="destructive" className="mt-4" onPress={() => setConfirming(true)}>
          <Trash2Icon aria-hidden className="size-4" />
          Excluir produto
        </Button>
    </section>
  );
}
