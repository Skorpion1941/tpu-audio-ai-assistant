"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, Download, Ellipsis, Folder, Pencil } from "lucide-react";
import { StatusBadge } from "@/components/RecordsTable";
import type { PipelineStage, RecordingDetail } from "@/lib/api";

const STAGES: { id: PipelineStage; label: string }[] = [
  { id: "upload", label: "Загрузка" },
  { id: "transcription", label: "Транскрипция" },
  { id: "analysis", label: "Анализ" },
  { id: "done", label: "Готово" },
];

export function RecordingHeader({
  record,
  title,
  audioSrc,
  transcriptText,
  onRename,
}: {
  record: RecordingDetail;
  title: string;
  audioSrc: string | null;
  transcriptText: string;
  onRename: (title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(title);
  }, [title]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const startEdit = () => {
    setDraft(title);
    setEditing(true);
  };

  const commit = () => {
    const next = draft.trim();
    setEditing(false);
    if (next && next !== title) onRename(next);
  };

  const downloadTranscript = () => {
    const blob = new Blob([transcriptText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  };

  return (
    <section className="bg-white px-6 pt-7 pb-[21px] shadow-[0_2px_18px_rgba(23,44,49,0.07)] sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-3">
            {editing ? (
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commit();
                  if (e.key === "Escape") {
                    setDraft(title);
                    setEditing(false);
                  }
                }}
                aria-label="Название записи"
                className="min-w-0 border-b-2 border-brand text-[28px] leading-tight font-bold text-ink focus:outline-none sm:text-[34px]"
              />
            ) : (
              <h1 className="min-w-0 [overflow-wrap:anywhere] text-[28px] leading-tight font-bold text-black sm:text-[34px]">
                {title}
              </h1>
            )}
            {!editing && (
              <button
                type="button"
                onClick={startEdit}
                aria-label="Переименовать запись"
                title="Переименовать"
                className="shrink-0 text-brand transition-colors hover:text-brand-hover"
              >
                <Pencil className="size-[22px]" strokeWidth={1.8} />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-2 text-[16px] text-ink sm:text-[18px]">
            <span className="font-bold">Дата: {record.createdAt}</span>
            <span className="flex items-center gap-2">
              <Clock className="size-[19px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="sr-only">Длительность:</span>
              <span className="font-bold">{record.duration}</span>
            </span>
            {record.folderName && (
              <span className="flex items-center gap-2">
                <Folder className="size-[19px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span className="sr-only">Папка:</span>
                <span className="font-bold">{record.folderName}</span>
              </span>
            )}
            <StatusBadge status={record.status} />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {audioSrc ? (
            <a
              href={audioSrc}
              download
              className="flex h-[37px] items-center justify-center rounded-[9px] border border-line px-6 text-[15px] font-semibold text-brand transition-colors hover:border-brand hover:bg-tint"
            >
              Скачать
            </a>
          ) : (
            <span
              aria-disabled="true"
              title="Аудиофайл ещё не загружен на сервер"
              className="flex h-[37px] items-center justify-center rounded-[9px] border border-line px-6 text-[15px] font-semibold text-ghost"
            >
              Скачать
            </span>
          )}

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Действия с записью"
              className="flex size-9 items-center justify-center rounded-lg text-ink transition-colors hover:bg-soft"
            >
              <Ellipsis className="size-5" strokeWidth={2} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute top-[42px] right-0 z-20 w-[248px] bg-white py-2 shadow-[0_8px_28px_rgba(23,44,49,0.18)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    startEdit();
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[15px] text-ink transition-colors hover:bg-soft"
                >
                  Переименовать
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={downloadTranscript}
                  disabled={!transcriptText}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[15px] text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:text-ghost disabled:hover:bg-transparent"
                >
                  Скачать транскрипцию
                </button>
                {audioSrc && (
                  <a
                    role="menuitem"
                    href={audioSrc}
                    download
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[15px] text-ink transition-colors hover:bg-soft"
                  >
                    <Download className="size-4" strokeWidth={1.8} aria-hidden="true" />
                    Скачать аудио
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-semibold text-brand">
          {STAGES.map((item, index) => (
            <span key={item.id} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-muted">
                  →
                </span>
              )}
              <span>{item.label}</span>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
