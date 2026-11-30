"use client";

import type { MouseEvent } from "react";

import { useCatalog } from "@/components/store/catalog-context";

/**
 * Faixa preta com as categorias em rolagem contínua. Cada item filtra o catálogo.
 * A animação pausa com o mouse ou o foco e não roda com "reduzir movimento".
 */
export function CategoryTape({ onSelect }: { onSelect: (category: string) => void }) {
  const { categories } = useCatalog();
  if (!categories.length) return null;

  function follow(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onSelect(id);
  }

  // Repete a lista para preencher telas largas; a segunda metade fecha o laço da animação.
  const repeat = Math.max(2, Math.ceil(10 / categories.length));
  const row = Array.from({ length: repeat }, () => categories).flat();

  return (
    <nav aria-label="Categorias em destaque" className="theme-ink group/tape overflow-hidden bg-ink">
      <div className="flex w-max animate-marquee group-hover/tape:[animation-play-state:paused] group-focus-within/tape:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:overflow-x-auto">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className={copy === 1 ? "flex shrink-0 motion-reduce:hidden" : "flex shrink-0"}
          >
            {row.map((category, index) => (
              <li
                key={`${category.id}-${index}`}
                className={index >= categories.length ? "shrink-0 motion-reduce:hidden" : "shrink-0"}
              >
                <a
                  href={`/?categoria=${category.id}#catalogo`}
                  onClick={(event) => follow(event, category.id)}
                  tabIndex={copy === 1 || index >= categories.length ? -1 : undefined}
                  aria-hidden={copy === 0 && index >= categories.length ? true : undefined}
                  className="flex min-h-24 items-center px-8 font-headline text-2xl tracking-wide whitespace-nowrap text-primary outline-none hover:text-ink-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset md:min-h-28 md:px-12 md:text-3xl"
                >
                  {category.name}
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </nav>
  );
}
