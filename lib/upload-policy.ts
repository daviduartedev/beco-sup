import "server-only";
import { DEFAULT_UPLOAD_LIMITS, type UploadLimits } from "@/lib/upload-limits";

export function uploadLimits(): UploadLimits {
  // A margem abaixo do limite padrão de 4,5 MB da Vercel cobre o formulário.
  return process.env.VERCEL === "1" ? { fileMb: 4, totalMb: 4 } : DEFAULT_UPLOAD_LIMITS;
}
