"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RecordingView } from "@/components/recordings/RecordingView";
import { fetchRecording, type RecordingDetail } from "@/lib/api";
import { recallRecording } from "@/lib/recordingCache";

type State =
  | { status: "loading" }
  | { status: "ready"; record: RecordingDetail }
  | { status: "missing" };

/** Заглушка экрана записи: показывается, пока id из адреса ещё не прочитан. */
export function RecordingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1248px]" aria-busy="true">
      <div className="h-[168px] animate-pulse bg-white" />
      <div className="mt-3 grid gap-3 lg:grid-cols-[336px_minmax(0,1fr)]">
        <div className="h-[420px] animate-pulse bg-white" />
        <div className="h-[420px] animate-pulse bg-white" />
      </div>
      <p className="sr-only">Загрузка записи</p>
    </div>
  );
}

export function RecordingLoader({ id }: { id: string | null }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    if (!id) {
      setState({ status: "missing" });
      return;
    }

    const cached = recallRecording(id);

    // Запись, открытая в этом сеансе, показываем сразу — backend может
    // ответить позже или не ответить вовсе.
    if (cached) setState({ status: "ready", record: cached });

    fetchRecording(id).then((detail) => {
      if (cancelled) return;
      const record = detail ?? cached;
      setState(record ? { status: "ready", record } : { status: "missing" });
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.status === "loading") {
    return <RecordingSkeleton />;
  }

  if (state.status === "missing") {
    return (
      <div className="mx-auto w-full max-w-[1248px] bg-white px-6 py-16 text-center shadow-[0_2px_18px_rgba(23,44,49,0.07)]">
        <p className="text-[22px] font-bold text-ink">Запись не найдена</p>
        <p className="mt-2 text-[16px] text-muted">
          Возможно, она удалена или ссылка устарела.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-brand px-6 text-[16px] font-semibold text-black transition-colors hover:bg-brand-hover"
        >
          К моим записям
        </Link>
      </div>
    );
  }

  return <RecordingView record={state.record} />;
}
