/**
 * PROTÓTIPO DESCARTÁVEL. Três variantes do cadastro de produto com variações,
 * alternáveis por `?variante=A|B|C` e `?produto=novo|exemplo`. Dados em memória.
 */

import { PrototypeSwitcher } from "@/components/prototype/prototype-switcher";

import { emptyDraft, sampleDraft } from "../_dados";
import { VariantA, VariantB, VariantC } from "./_variantes";

const variants = [
  { key: "A", name: "Página única com tabela" },
  { key: "B", name: "Assistente em etapas" },
  { key: "C", name: "Matriz sabor × tamanho" },
];

export default async function PrototypeCadastro({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const variant = params.variante ?? "A";
  const initial = params.produto === "novo" ? emptyDraft() : sampleDraft;
  const key = `${variant}-${params.produto ?? "exemplo"}`;

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2 text-xs">
        <a href={`?variante=${variant}&produto=exemplo`} className={`rounded-sm border px-2 py-1 ${params.produto !== "novo" ? "border-ink bg-ink text-ink-foreground" : "border-border"}`}>
          Editar produto existente
        </a>
        <a href={`?variante=${variant}&produto=novo`} className={`rounded-sm border px-2 py-1 ${params.produto === "novo" ? "border-ink bg-ink text-ink-foreground" : "border-border"}`}>
          Cadastrar do zero
        </a>
      </div>
      {variant === "A" && <VariantA key={key} initial={initial} />}
      {variant === "B" && <VariantB key={key} initial={initial} />}
      {variant === "C" && <VariantC key={key} initial={initial} />}
      <PrototypeSwitcher variants={variants} />
    </>
  );
}
