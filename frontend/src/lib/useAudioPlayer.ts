"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Всё, что нужно кнопкам плеера; сам <audio> живёт в компоненте. */
export type AudioControls = {
  playing: boolean;
  current: number;
  duration: number;
  rate: number;
  muted: boolean;
  failed: boolean;
  toggle: () => void;
  seek: (seconds: number) => void;
  skip: (delta: number) => void;
  changeRate: (rate: number) => void;
  toggleMute: () => void;
};

/**
 * Управление одним аудиоэлементом на весь экран записи:
 * плеер и транскрипция работают с ним вместе (клик по реплике — переход).
 */
export function useAudioPlayer(src: string | null) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
    setFailed(false);
  }, [src]);

  // Метаданные могут загрузиться ещё до гидратации — сверяемся с элементом.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const sync = () => {
      if (Number.isFinite(el.duration)) setDuration(el.duration);
      setCurrent(el.currentTime);
      setPlaying(!el.paused);
    };
    sync();
    el.addEventListener("loadedmetadata", sync);
    el.addEventListener("durationchange", sync);
    return () => {
      el.removeEventListener("loadedmetadata", sync);
      el.removeEventListener("durationchange", sync);
    };
  }, [src]);

  const seek = useCallback((seconds: number) => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(el.duration)) return;
    const next = Math.min(Math.max(seconds, 0), el.duration);
    el.currentTime = next;
    setCurrent(next);
  }, []);

  const skip = useCallback(
    (delta: number) => {
      const el = audioRef.current;
      if (!el) return;
      seek(el.currentTime + delta);
    },
    [seek],
  );

  const toggle = useCallback(() => {
    const el = audioRef.current;
    if (!el || !src) return;
    if (el.paused) {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setFailed(true));
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [src]);

  const changeRate = useCallback((value: number) => {
    setRate(value);
    if (audioRef.current) audioRef.current.playbackRate = value;
  }, []);

  const toggleMute = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }, []);

  const controls: AudioControls = {
    playing,
    current,
    duration,
    rate,
    muted,
    failed,
    toggle,
    seek,
    skip,
    changeRate,
    toggleMute,
  };

  return {
    audioRef,
    controls,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onTimeUpdate: (e: React.SyntheticEvent<HTMLAudioElement>) =>
      setCurrent(e.currentTarget.currentTime),
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLAudioElement>) => {
      if (Number.isFinite(e.currentTarget.duration))
        setDuration(e.currentTarget.duration);
      e.currentTarget.playbackRate = rate;
    },
    onEnded: () => {
      setPlaying(false);
      setCurrent(0);
    },
    onError: () => setFailed(true),
  };
}
