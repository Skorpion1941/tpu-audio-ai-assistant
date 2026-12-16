"use client";

import { useMemo, useState } from "react";
import {
  Check,
  FileText,
  MessageSquare,
  Mic,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { formatTimestamp } from "@/lib/format";
import type { RecordStatus, Speaker, TranscriptSegment } from "@/lib/api";
import { speakerNumber, speakerTone } from "@/components/recordings/speakerTone";

type Tab = "transcript" | "report" | "chat";

const TABS: { id: Tab; label: string }[] = [
  { id: "transcript", label: "Транскрипция" },
  { id: "report", label: "Отчёт" },
  { id: "chat", label: "Чат с ИИ" },
];

/** Разбивает текст реплики, подсвечивая совпадения с поиском. */
function withHighlight(text: string, query: string) {
  const needle = query.trim();
  if (!needle) return text;

  const parts = text.split(new RegExp(`(${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((part, index) =>
    part.toLowerCase() === needle.toLowerCase() ? (
      <mark key={index} className="bg-brand/25 text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function EmptyState({
  icon: Icon,
  title,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-tint">
        <Icon className="size-6 text-brand" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <p className="mt-4 text-[17px] font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-[420px] text-[15px] text-muted">{hint}</p>
    </div>
  );
}

export function TranscriptPanel({
  status,
  segments,
  speakers,
  language,
  speakerFilter,
  onClearSpeakerFilter,
  onSeek,
  hasAudio,
}: {
  status: RecordStatus;
  segments: TranscriptSegment[];
  speakers: Speaker[];
  language?: string;
  speakerFilter: string | null;
  onClearSpeakerFilter: () => void;
  onSeek: (seconds: number) => void;
  hasAudio: boolean;
}) {
  const [tab, setTab] = useState<Tab>("transcript");
  const [query, setQuery] = useState("");
  const [highlightTasks, setHighlightTasks] = useState(true);

  const filterName =
    speakerFilter && speakers.find((s) => s.id === speakerFilter)?.name;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...segments]
      .sort((a, b) => a.startSeconds - b.startSeconds)
      .filter((segment) => {
        if (speakerFilter && segment.speakerId !== speakerFilter) return false;
        if (needle && !segment.text.toLowerCase().includes(needle)) return false;
        return true;
      });
  }, [segments, speakerFilter, query]);

  const speakerIndex = (segment: TranscriptSegment) => {
    const index = speakers.findIndex(
      (s) => s.id === segment.speakerId || s.name === segment.speakerName,
    );
    return index < 0 ? 0 : index;
  };

  return (
    <section className="flex flex-col bg-white shadow-[0_2px_18px_rgba(23,44,49,0.07)]">
      <div
        role="tablist"
        aria-label="Разделы записи"
        className="flex bg-brand"
      >
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-12 border-r border-white/40 px-5 text-[20px] leading-none font-bold whitespace-nowrap transition-colors ${
                active
                  ? "bg-white text-black"
                  : "text-white hover:bg-brand-hover"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "transcript" && (
        <>
          <div className="flex flex-wrap items-center gap-2 px-3 pt-3">
            <label className="flex h-[38px] min-w-[220px] flex-1 items-center gap-3 rounded-lg bg-soft px-4">
              <Search className="size-[19px] shrink-0 text-muted" strokeWidth={1.8} aria-hidden="true" />
              <span className="sr-only">Поиск по транскрипции</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти слово или фразу"
                className="w-full bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
              />
            </label>
            {language && (
              <span className="flex h-[38px] items-center rounded-lg bg-soft px-4 text-[15px] font-semibold text-ink">
                {language}
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-3">
            {filterName ? (
              <button
                type="button"
                onClick={onClearSpeakerFilter}
                className="flex h-7 items-center gap-1.5 rounded-md bg-tint px-3 text-[15px] font-semibold text-brand-ink transition-colors hover:bg-tint-strong"
              >
                {filterName}
                <X className="size-4" strokeWidth={2} aria-hidden="true" />
                <span className="sr-only">Сбросить фильтр по спикеру</span>
              </button>
            ) : (
              <span className="flex h-7 items-center rounded-md bg-soft px-3 text-[15px] font-semibold text-muted">
                Все спикеры
              </span>
            )}

            <button
              type="button"
              onClick={() => setHighlightTasks((v) => !v)}
              aria-pressed={highlightTasks}
              className={`flex items-center gap-2 text-[15px] font-semibold transition-colors ${
                highlightTasks ? "text-brand-ink" : "text-muted hover:text-ink"
              }`}
            >
              <Check
                className="size-[18px]"
                strokeWidth={2.2}
                aria-hidden="true"
                style={{ opacity: highlightTasks ? 1 : 0.25 }}
              />
              Подсветить задачи
            </button>
          </div>

          <div className="scroll-thin mt-2 max-h-[664px] overflow-y-auto pb-3">
            {segments.length === 0 ? (
              <EmptyState
                icon={status === "processing" ? Mic : FileText}
                title={
                  status === "processing"
                    ? "Идёт транскрипция"
                    : "Транскрипции пока нет"
                }
                hint={
                  status === "processing"
                    ? "Текст появится, когда сервер обработает запись."
                    : "Текст записи придёт с сервера после распознавания."
                }
              />
            ) : visible.length === 0 ? (
              <EmptyState
                icon={Search}
                title="Ничего не найдено"
                hint="Измените запрос или сбросьте фильтр по спикеру."
              />
            ) : (
              <ul>
                {visible.map((segment) => {
                  const index = speakerIndex(segment);
                  const tone = speakerTone(index);
                  const name =
                    speakers[index]?.name ??
                    segment.speakerName ??
                    `Спикер ${speakerNumber(index)}`;
                  const highlighted = segment.isTask && highlightTasks;

                  return (
                    <li key={segment.id} className="px-3">
                      <article
                        className={`rounded-lg px-3 py-3 transition-colors ${
                          highlighted
                            ? "border border-brand bg-tint/70"
                            : "border border-transparent hover:bg-soft"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                          <span
                            className={`inline-flex h-9 items-center rounded-[18px] px-4 text-[17px] leading-none font-bold ${tone.pill}`}
                          >
                            {name}
                          </span>
                          <span className="text-[16px] text-muted tabular-nums">
                            {formatTimestamp(segment.startSeconds)}
                          </span>
                          <span className="ml-auto flex items-center gap-3">
                            {segment.isTask && (
                              <span className="flex h-7 items-center rounded-md bg-task-bg px-2.5 text-[15px] font-semibold text-task-ink">
                                Задача
                              </span>
                            )}
                            {segment.isPaused && (
                              <span className="text-[15px] font-semibold text-brand-ink">
                                На паузе
                              </span>
                            )}
                          </span>
                        </div>

                        {hasAudio ? (
                          <button
                            type="button"
                            onClick={() => onSeek(segment.startSeconds)}
                            title={`Перейти к ${formatTimestamp(segment.startSeconds)}`}
                            className="mt-2 block w-full text-left text-[17px] leading-[20px] text-ink"
                          >
                            {withHighlight(segment.text, query)}
                          </button>
                        ) : (
                          <p className="mt-2 text-[17px] leading-[20px] text-ink">
                            {withHighlight(segment.text, query)}
                          </p>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}

      {tab === "report" && (
        <EmptyState
          icon={FileText}
          title="Отчёта пока нет"
          hint="Решения встречи и краткое резюме появятся, когда сервер проанализирует запись."
        />
      )}

      {tab === "chat" && (
        <EmptyState
          icon={MessageSquare}
          title="Чат по записи"
          hint="Здесь можно будет задать вопрос по содержанию записи — чат заработает, когда сервер обработает транскрипцию."
        />
      )}
    </section>
  );
}
