import { isApiError } from "@/requests/api-error";

const ACTIVE_GENERATION_STATUSES = new Set([
  "PENDING",
  "WRITING",
  "MODERATING",
  "QUEUED",
  "RUNNING",
]);

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Принято",
  WRITING: "Пишем текст",
  MODERATING: "Проверка",
  QUEUED: "В очереди",
  RUNNING: "Собираем трек",
  READY: "Готово",
  REJECTED: "Отклонено",
  FAILED: "Не получилось",
};

const ERROR_LABELS: Record<string, string> = {
  CONTENT_REJECTED: "Текст не прошёл проверку",
  SONG_DRAFT_INVALID: "Не получилось собрать песню",
  GENERATION_FAILED: "Не получилось собрать песню",
};

export function isActiveGenerationStatus(status: string): boolean {
  return ACTIVE_GENERATION_STATUSES.has(status);
}

/** Retention is a backend concern. Expired songs are not a UI state. */
export function isExpiredGenerationStatus(status: string): boolean {
  return status === "EXPIRED";
}

export function visibleGenerations<T extends { status: string }>(items: T[]): T[] {
  return items.filter((item) => !isExpiredGenerationStatus(item.status));
}

export function isExpiredGenerationError(error: unknown): boolean {
  return isApiError(error) && (error.status === 410 || error.errorCode === "EXPIRED");
}

export function generationStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function generationErrorLabel(errorCode: string | null): string | null {
  if (!errorCode) return null;
  return ERROR_LABELS[errorCode] ?? null;
}
