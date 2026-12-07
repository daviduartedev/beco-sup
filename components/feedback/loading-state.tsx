export function LoadingState({ label }: { label: string }) {
  return <div aria-busy="true" className="flex flex-col gap-3">
    <p role="status" className="sr-only">{label}</p>
    <div aria-hidden="true" className="h-6 w-48 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
    <div aria-hidden="true" className="flex flex-col gap-3">{[0, 1, 2].map(key => <div key={key} className="h-24 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />)}</div>
  </div>;
}
