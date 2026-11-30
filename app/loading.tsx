import { LoadingState } from "@/components/feedback/loading-state";

export default function Loading() {
  return <main className="mx-auto w-full max-w-store flex-1 px-gutter py-10"><LoadingState label="Carregando Beco..." /></main>;
}
