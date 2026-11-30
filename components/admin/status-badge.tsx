import { statusLabel, type ProductStatus } from "@/lib/admin-types";

const styles: Record<ProductStatus, string> = {
  publicado: "border-success/40 bg-success/10 text-success",
  rascunho: "border-border bg-muted text-muted-foreground",
  oculto: "border-ink/30 bg-primary text-primary-foreground",
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-sm border px-2 text-xs font-bold tracking-[0.08em] uppercase ${styles[status]}`}>
      {statusLabel[status]}
    </span>
  );
}
