/**
 * Тонкий клиент к backend.
 *
 * Пока backend недоступен, функции возвращают пустые данные — интерфейс
 * показывает состояния «ничего нет» вместо демонстрационных записей.
 * Адрес задаётся переменной окружения NEXT_PUBLIC_API_URL.
 */

export type FolderNode = {
  id: string;
  name: string;
  count: number;
  children?: FolderNode[];
};

export type RecordStatus = "done" | "processing" | "error";

export type Recording = {
  id: string;
  title: string;
  createdAt: string;
  duration: string;
  status: RecordStatus;
  /** Ссылка на аудиофайл, приходящая с backend. */
  audioUrl?: string;
  folderId?: string;
};

/** Этап обработки записи, который показывает полоса прогресса. */
export type PipelineStage = "upload" | "transcription" | "analysis" | "done";

export type Speaker = {
  id: string;
  name: string;
  /** Длительность реплик спикера в формате «6:10». */
  duration: string;
  /** Доля реплик в записи, проценты. */
  share: number;
};

export type TranscriptSegment = {
  id: string;
  /** Ссылка на спикера из списка speakers. */
  speakerId?: string;
  /** Имя спикера, если backend не отдаёт список спикеров. */
  speakerName?: string;
  /** Начало реплики, секунды от начала записи. */
  startSeconds: number;
  text: string;
  /** Реплика, в которой распознана задача. */
  isTask?: boolean;
  /** Реплика помечена как пауза в разговоре. */
  isPaused?: boolean;
};

/** Запись со всеми данными экрана: папка, спикеры, транскрипция. */
export type RecordingDetail = Recording & {
  folderName?: string;
  /** Язык транскрипции, например «Русский». */
  language?: string;
  stage?: PipelineStage;
  /** Прогресс обработки 0–100. */
  progress?: number;
  speakers?: Speaker[];
  segments?: TranscriptSegment[];
  /** Готовая осциллограмма для плеера (0–1), если backend её отдаёт. */
  peaks?: number[];
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

async function getJson<T>(path: string): Promise<T | null> {
  if (!API_BASE) return null;

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchFolders(): Promise<FolderNode[]> {
  return (await getJson<FolderNode[]>("/folders")) ?? [];
}

export async function fetchRecordings(): Promise<Recording[]> {
  return (await getJson<Recording[]>("/recordings")) ?? [];
}

/** Детали одной записи: транскрипция, спикеры, этап обработки. */
export async function fetchRecording(
  id: string,
): Promise<RecordingDetail | null> {
  return getJson<RecordingDetail>(`/recordings/${encodeURIComponent(id)}`);
}

/** Приводит ссылку на аудио из ответа backend к абсолютному URL. */
export function resolveAudioUrl(url?: string): string | null {
  if (!url) return null;
  if (
    /^(https?:)?\/\//.test(url) ||
    url.startsWith("blob:") ||
    url.startsWith("data:") ||
    url.startsWith("/")
  ) {
    return url;
  }
  if (!API_BASE) return url;
  return `${API_BASE}/${url.replace(/^\.?\//, "")}`;
}
