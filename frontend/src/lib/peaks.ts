/** Осциллограмма для плеера: считается из самого аудиофайла. */

/*
 * Декодирование разворачивает файл в PCM и держит его в памяти, поэтому
 * длинные записи (лекция на час) здесь не считаем — для них backend отдаёт
 * готовые peaks, иначе плеер рисует обычную полосу прогресса.
 */
const MAX_BYTES = 12 * 1024 * 1024;
const BARS = 80;

/**
 * Читает файл и считает амплитуду по отрезкам, возвращая значения 0–1.
 * Если файл недоступен (CORS, сеть, слишком большой) — null.
 */
export async function computePeaks(url: string): Promise<number[] | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const declared = Number(res.headers.get("content-length") ?? "0");
    if (declared > MAX_BYTES) return null;

    const buffer = await res.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) return null;

    const ctx = new AudioContext();
    try {
      const audio = await ctx.decodeAudioData(buffer);
      return peaksFromBuffer(audio, BARS);
    } finally {
      void ctx.close();
    }
  } catch {
    return null;
  }
}

function peaksFromBuffer(audio: AudioBuffer, bars: number): number[] | null {
  const channel = audio.getChannelData(0);
  if (!channel.length) return null;

  const size = Math.floor(channel.length / bars) || 1;
  const peaks: number[] = [];

  for (let i = 0; i < bars; i += 1) {
    const start = i * size;
    const end = Math.min(start + size, channel.length);
    let sum = 0;
    for (let j = start; j < end; j += 1) sum += channel[j] * channel[j];
    peaks.push(Math.sqrt(sum / Math.max(end - start, 1)));
  }

  const max = Math.max(...peaks);
  if (max <= 0) return null;
  return peaks.map((p) => p / max);
}
