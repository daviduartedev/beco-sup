export type UploadLimits = { fileMb: number; totalMb: number };

export const DEFAULT_UPLOAD_LIMITS: UploadLimits = { fileMb: 5, totalMb: 25 };
export const MB = 1024 * 1024;
