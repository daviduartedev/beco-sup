"use client";

import { usePathname } from "next/navigation";
import { useSearchShortcut } from "@/lib/use-search-shortcut";

const links = [
  { href: "/painel", label: "Produtos", match: (path: string) => path === "/painel" || path.startsWith("/painel/produtos") },
  { href: "/painel/categorias", label: "Categorias", match: (path: string) => path.startsWith("/painel/categorias") },
  { href: "/painel/ajuda", label: "Ajuda", match: (path: string) => path.startsWith("/painel/ajuda") },
];

export function AdminNav() {
  const pathname = usePathname();
  useSearchShortcut("busca-painel");
  return (
    <nav aria-label="Painel" className="order-last flex w-full items-center gap-1 sm:order-none sm:w-auto">
      {links.map((link) => {
        const current = link.match(pathname);
        return (
          <a
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={
              current
                ? "inline-flex min-h-control-sm items-center rounded-md bg-primary/15 px-3 text-sm font-semibold text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring"
                : "inline-flex min-h-control-sm items-center rounded-md px-3 text-sm font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
            }
          >
            {link.label}
          </a>
        );
      })}
    </nav>
  );
}
