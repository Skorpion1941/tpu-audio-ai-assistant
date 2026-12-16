import type { Recording } from "@/lib/api";

/**
 * Записи, открытые в этом сеансе. Backend пока нет, а запись, созданная
 * в интерфейсе, до его появления живёт только в памяти — из этого хранилища
 * экран записи может её подхватить по id из адреса.
 */
const cache = new Map<string, Recording>();

export function rememberRecording(record: Recording) {
  cache.set(record.id, record);
}

export function recallRecording(id: string): Recording | null {
  return cache.get(id) ?? null;
}
