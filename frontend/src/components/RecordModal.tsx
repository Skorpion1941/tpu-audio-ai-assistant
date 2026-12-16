"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, MicOff, Pause, Play, Square, X } from "lucide-react";

type Phase = "requesting" | "recording" | "paused" | "denied" | "unsupported";

/** Форматы, которые умеет писать браузер: от Chrome до Safari. */
const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported)
    return undefined;
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type));
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function defaultTitle() {
  return `Запись ${new Date().toLocaleDateString("ru-RU")}`;
}

export function RecordModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string, duration: string, audioUrl?: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>("requesting");
  const [seconds, setSeconds] = useState(0);
  const [title, setTitle] = useState("");
  // Повторный запрос доступа к микрофону после отказа.
  const [attempt, setAttempt] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const finishedRef = useRef(false);
  const secondsRef = useRef(0);
  const titleRef = useRef("");

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  useEffect(() => {
    secondsRef.current = seconds;
  }, [seconds]);

  // Запрос микрофона и запуск записи при открытии окна.
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    finishedRef.current = false;
    chunksRef.current = [];
    setPhase("requesting");
    setSeconds(0);
    setTitle("");

    const release = () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      recorderRef.current = null;
    };

    (async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      ) {
        setPhase("unsupported");
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        if (!cancelled) setPhase("denied");
        return;
      }

      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;

      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        release();

        if (!finishedRef.current || !blob.size) {
          onClose();
          return;
        }

        const url = URL.createObjectURL(blob);
        onCreate(
          titleRef.current.trim() || defaultTitle(),
          formatTime(secondsRef.current),
          url,
        );
        onClose();
      };

      recorder.start(1000);
      setPhase("recording");
    })();

    return () => {
      cancelled = true;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        // Закрытие окна без «Завершить» — запись выбрасываем, без сохранения.
        finishedRef.current = false;
        recorder.onstop = null;
        recorder.stop();
      }
      release();
    };
    // onCreate/onClose приходят из родителя; перезапуск нужен только по
    // открытию окна и повторному запросу доступа.
  }, [open, attempt]);

  // Секундомер идёт только во время записи, пауза его останавливает.
  useEffect(() => {
    if (!open || phase !== "recording") return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [open, phase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const togglePause = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder) return;

    if (recorder.state === "recording") {
      recorder.pause();
      setPhase("paused");
    } else if (recorder.state === "paused") {
      recorder.resume();
      setPhase("recording");
    }
  }, []);

  const finish = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      onClose();
      return;
    }
    finishedRef.current = true;
    recorder.stop();
  }, [onClose]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  if (!open) return null;

  const active = phase === "recording" || phase === "paused";
  const failed = phase === "denied" || phase === "unsupported";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-modal-title"
        className="w-full max-w-[460px] bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.2)]"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="record-modal-title" className="text-[24px] leading-8 font-bold">
            Запись с микрофона
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="text-muted transition-colors hover:text-ink"
          >
            <X className="size-6" strokeWidth={1.8} />
          </button>
        </div>

        <div
          className="mt-6 flex h-32 flex-col items-center justify-center bg-black px-4 text-center"
          aria-live="polite"
        >
          {phase === "requesting" && (
            <>
              <Loader2 className="size-7 animate-spin text-brand" strokeWidth={2} aria-hidden="true" />
              <span className="mt-3 text-[15px] text-white/80">
                Запрашиваем доступ к микрофону…
              </span>
              <span className="mt-1 text-[13px] text-white/50">
                Разрешите запись в запросе браузера
              </span>
            </>
          )}

          {failed && (
            <>
              <MicOff className="size-7 text-white/60" strokeWidth={1.8} aria-hidden="true" />
              <span className="mt-3 text-[15px] text-white/80">
                {phase === "denied"
                  ? "Браузер не дал доступ к микрофону"
                  : "Запись с микрофона не поддерживается"}
              </span>
              <span className="mt-1 text-[13px] text-white/50">
                {phase === "denied"
                  ? "Разрешите микрофон в настройках сайта и попробуйте снова"
                  : "Откройте сайт в актуальном Chrome, Edge или Safari"}
              </span>
            </>
          )}

          {active && (
            <>
              <span className="font-mono text-[40px] leading-none text-white tabular-nums">
                {formatTime(seconds)}
              </span>
              <span className="mt-3 flex items-center gap-2 text-[14px] text-white/70">
                <span
                  className={`size-2 rounded-full ${
                    phase === "paused" ? "bg-ghost" : "animate-pulse bg-brand"
                  }`}
                />
                {phase === "paused" ? "Пауза" : "Идёт запись"}
              </span>
            </>
          )}
        </div>

        <label className="mt-5 block">
          <span className="text-[15px] font-semibold">Название записи</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Например, Лекция 4"
            disabled={phase !== "recording" && phase !== "paused"}
            className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-[15px] placeholder:text-muted focus:border-brand focus:outline-none disabled:bg-head"
          />
        </label>

        <div className="mt-6 flex gap-3">
          {failed ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 flex-1 items-center justify-center rounded-lg border border-line text-[15px] font-semibold transition-colors hover:bg-head"
              >
                Закрыть
              </button>
              {phase === "denied" && (
                <button
                  type="button"
                  onClick={retry}
                  className="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand text-[15px] font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  Попробовать снова
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={togglePause}
                disabled={!active}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-line text-[15px] font-semibold transition-colors hover:bg-head disabled:cursor-not-allowed disabled:text-ghost disabled:hover:bg-transparent"
              >
                {phase === "paused" ? (
                  <>
                    <Play className="size-4" strokeWidth={2} />
                    Продолжить
                  </>
                ) : (
                  <>
                    <Pause className="size-4" strokeWidth={2} />
                    Пауза
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={finish}
                disabled={!active}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand text-[15px] font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Square className="size-4" strokeWidth={2} />
                Завершить
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
