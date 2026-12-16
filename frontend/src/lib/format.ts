/** Форматирование времени в плеере и транскрипции. */

/** Секунды → «05:40», а с часами — «1:05:40». */
export function formatDuration(value: number, withHours = true) {
  if (!Number.isFinite(value) || value < 0) return "00:00";
  const total = Math.floor(value);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, "0");
  if (h && withHours) return `${h}:${String(m).padStart(2, "0")}:${ss}`;
  return `${String(h * 60 + m).padStart(2, "0")}:${ss}`;
}

/** Секунды → «05:40» без часов, как метки времени у реплик. */
export function formatTimestamp(value: number) {
  return formatDuration(value, false);
}
