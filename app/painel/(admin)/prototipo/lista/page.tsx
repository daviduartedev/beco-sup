/**
 * PROTÓTIPO DESCARTÁVEL. Três variantes da lista de produtos do painel,
 * alternáveis por `?variante=A|B|C`. Dados em memória.
 */

import { PrototypeSwitcher } from "@/components/prototype/prototype-switcher";

import { sampleProducts } from "../_dados";
import { VariantA, VariantB, VariantC } from "./_variantes";

const variants = [
  { key: "A", name: "Lista com linhas expansíveis" },
  { key: "B", name: "Grade com faixa de atenção" },
  { key: "C", name: "Estoque primeiro" },
];

export default async function PrototypeLista({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const variant = (await searchParams).variante ?? "A";
  return (
    <>
      {variant === "A" && <VariantA initial={sampleProducts} />}
      {variant === "B" && <VariantB initial={sampleProducts} />}
      {variant === "C" && <VariantC initial={sampleProducts} />}
      <PrototypeSwitcher variants={variants} />
    </>
  );
}
