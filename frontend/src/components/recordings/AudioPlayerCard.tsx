"use client";

import { useRef } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { formatDuration } from "@/lib/format";
import type { AudioControls } from "@/lib/useAudioPlayer";

const SKIP_SECONDS = 10;
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** Осциллограмма: полосы по амплитудам, прослушанная часть — зелёная. */
function Waveform({
  peaks,
  progress,
  onSeek,
}: {
  peaks: number[];
  progress: number;
  onSeek: (fraction: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const seekAt = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fraction = (clientX - rect.left) / rect.width;
    onSeek(Math.min(Math.max(fraction, 0), 1));
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Позиция воспроизведения"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seekAt(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) seekAt(e.clientX);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") onSeek(progress - 0.02);
        if (e.key === "ArrowRight") onSeek(progress + 0.02);
      }}
      className="flex h-11 w-full cursor-pointer items-center gap-[1px] overflow-hidden focus-visible:outline-brand"
    >
      {peaks.map((peak, index) => {
        // Корень сглаживает разницу громких и тихих мест, как на макете.
        const height = Math.max(Math.pow(peak, 0.6) * 100, 7);
        const played = index / peaks.length <= progress;
        return (
          <span
            key={index}
            aria-hidden="true"
            className={`min-w-0 flex-1 rounded-[1px] ${
              played ? "bg-brand" : "bg-tint-strong"
            }`}
            style={{ height: `${height}%` }}
          />
        );
      })}
    </div>
  );
}

export function AudioPlayerCard({
  controls,
  peaks,
  hasAudio,
}: {
  controls: AudioControls;
  peaks: number[] | null;
  hasAudio: boolean;
}) {
  const { current, duration, playing, rate, muted, failed } = controls;
  const progress = duration > 0 ? Math.min(current / duration, 1) : 0;
  const disabled = !hasAudio || failed;

  return (
    <section className="bg-white px-6 py-5 shadow-[0_2px_18px_rgba(23,44,49,0.07)]">
      <div className="flex items-center justify-between">
        <h2 className="text-[22px] leading-7 font-bold text-black">Аудиозапись</h2>
        <button
          type="button"
          onClick={controls.toggleMute}
          disabled={disabled}
          aria-pressed={muted}
          aria-label={muted ? "Включить звук" : "Выключить звук"}
          title={muted ? "Включить звук" : "Выключить звук"}
          className="flex size-8 items-center justify-center rounded-lg text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:text-ghost"
        >
          {muted ? (
            <VolumeX className="size-[21px]" strokeWidth={1.8} />
          ) : (
            <Volume2 className="size-[21px]" strokeWidth={1.8} />
          )}
        </button>
      </div>

      {!hasAudio ? (
        <div className="mt-4 bg-head px-4 py-6 text-center">
          <p className="text-[16px] font-semibold text-ink">Аудиозапись недоступна</p>
          <p className="mt-1 text-[14px] text-muted">
            Файл появится, когда запись будет загружена на сервер.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4">
            {peaks ? (
              <Waveform
                peaks={peaks}
                progress={progress}
                onSeek={(fraction) => controls.seek(fraction * duration)}
              />
            ) : (
              <label className="block py-[18px]">
                <span className="sr-only">Позиция воспроизведения</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={Math.min(current, duration || 0)}
                  onChange={(e) => controls.seek(Number(e.target.value))}
                  disabled={!duration || failed}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-tint-strong disabled:cursor-not-allowed disabled:opacity-40 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand"
                  style={{
                    background: `linear-gradient(to right, var(--color-brand) ${
                      progress * 100
                    }%, var(--color-tint-strong) ${progress * 100}%)`,
                  }}
                />
              </label>
            )}
          </div>

          <div className="mt-3 flex items-baseline justify-between text-[15px] tabular-nums">
            <span className="font-semibold text-brand">{formatDuration(current)}</span>
            <span className="text-muted">{formatDuration(duration)}</span>
          </div>

          <div className="mt-3 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => controls.skip(-SKIP_SECONDS)}
              disabled={disabled || !duration}
              aria-label={`Назад на ${SKIP_SECONDS} секунд`}
              title={`Назад на ${SKIP_SECONDS} с`}
              className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:text-ghost"
            >
              <SkipBack className="size-6" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={controls.toggle}
              disabled={disabled}
              aria-label={playing ? "Пауза" : "Воспроизвести"}
              className="flex size-12 items-center justify-center rounded-full bg-brand text-black transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              {playing ? (
                <Pause className="size-5 fill-current" strokeWidth={0} />
              ) : (
                <Play className="ml-0.5 size-5 fill-current" strokeWidth={0} />
              )}
            </button>

            <button
              type="button"
              onClick={() => controls.skip(SKIP_SECONDS)}
              disabled={disabled || !duration}
              aria-label={`Вперёд на ${SKIP_SECONDS} секунд`}
              title={`Вперёд на ${SKIP_SECONDS} с`}
              className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:text-ghost"
            >
              <SkipForward className="size-6" strokeWidth={1.8} />
            </button>
          </div>
        </>
      )}

      {failed && (
        <p className="mt-3 text-[14px] text-danger" role="alert">
          Не удалось загрузить аудиофайл. Попробуйте открыть запись позже.
        </p>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-line pt-3">
        <span className="text-[16px] text-muted">Скорость</span>
        <label className="flex items-center gap-1">
          <span className="sr-only">Скорость воспроизведения</span>
          <select
            value={rate}
            onChange={(e) => controls.changeRate(Number(e.target.value))}
            disabled={disabled}
            className="appearance-none bg-transparent pr-1 text-[16px] font-bold text-ink focus:outline-none disabled:text-ghost"
          >
            {RATES.map((value) => (
              <option key={value} value={value}>
                {value}x
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 text-ink"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </label>
      </div>
    </section>
  );
}
