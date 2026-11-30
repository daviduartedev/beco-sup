"use client";

/**
 * PROTÓTIPO DESCARTÁVEL. Barra flutuante para alternar variantes de UI via `?variante=`.
 * Some em build de produção.
 */

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";

export function PrototypeSwitcher({ variants }: { variants: { key: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const currentKey = params.get("variante") ?? variants[0].key;
  const index = Math.max(0, variants.findIndex((v) => v.key === currentKey));

  const go = useCallback(
    (delta: number) => {
      const next = variants[(index + delta + variants.length) % variants.length];
      const search = new URLSearchParams(params.toString());
      search.set("variante", next.key);
      router.replace(`${pathname}?${search.toString()}`, { scroll: false });
    },
    [index, params, pathname, router, variants],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], [role=listbox], [role=dialog]")) return;
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (process.env.NODE_ENV === "production") return null;

  const current = variants[index];
  return (
    <div className="fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-1 rounded-md border-2 border-fuchsia-500 bg-zinc-950 p-1 font-mono text-sm text-white shadow-2xl">
      <button type="button" onClick={() => go(-1)} aria-label="Variante anterior" className="grid size-8 place-items-center rounded-sm hover:bg-white/15">
        <ChevronLeftIcon className="size-4" />
      </button>
      <span className="min-w-56 px-2 text-center">
        <span className="text-fuchsia-400">PROTÓTIPO</span> {current.key} ({current.name})
      </span>
      <button type="button" onClick={() => go(1)} aria-label="Próxima variante" className="grid size-8 place-items-center rounded-sm hover:bg-white/15">
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  );
}

export function StateDump({ value }: { value: unknown }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <details className="mt-10 mb-20 rounded-md border border-dashed border-fuchsia-500/60 p-3 font-mono text-xs">
      <summary className="cursor-pointer text-fuchsia-600">Estado do protótipo (só para conferência)</summary>
      <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap">{JSON.stringify(value, null, 2)}</pre>
    </details>
  );
}
