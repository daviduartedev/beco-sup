import { LoaderCircleIcon } from "lucide-react";

export function LoadingState({ label }: { label: string }) {
  return <div aria-busy="true" className="flex flex-col gap-4">
    <p role="status" className="flex items-center gap-2 font-semibold"><LoaderCircleIcon aria-hidden className="size-5 animate-spin motion-reduce:animate-none" />{label}</p>
    <div aria-hidden="true" className="flex flex-col gap-3">{[0, 1, 2].map(key => <div key={key} className="h-24 rounded-xl border border-border bg-card" />)}</div>
  </div>;
}
