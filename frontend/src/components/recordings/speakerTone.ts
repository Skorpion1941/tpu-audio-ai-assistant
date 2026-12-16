/** Цвета спикеров по кругу: номер в списке и плашка в транскрипции. */
const TONES = [
  { badge: "bg-speaker-1-bg text-speaker-1", pill: "bg-tint text-ink" },
  { badge: "bg-speaker-2-bg text-speaker-2", pill: "bg-speaker-2-bg text-ink" },
  { badge: "bg-speaker-3-bg text-speaker-3", pill: "bg-speaker-3-bg text-ink" },
  { badge: "bg-speaker-4-bg text-speaker-4", pill: "bg-speaker-4-bg text-ink" },
] as const;

export function speakerTone(index: number) {
  return TONES[((index % TONES.length) + TONES.length) % TONES.length];
}

/** «01», «02» … для номера спикера. */
export function speakerNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}
