"use client";

import { Check, List } from "lucide-react";
import type { Speaker } from "@/lib/api";
import { speakerNumber, speakerTone } from "@/components/recordings/speakerTone";

export function SpeakersList({
  speakers,
  selectedId,
  onSelect,
}: {
  speakers: Speaker[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <section className="bg-white px-6 py-5 shadow-[0_2px_18px_rgba(23,44,49,0.07)]">
      <h2 className="text-[24px] leading-7 font-bold text-black">Спикеры</h2>

      {speakers.length === 0 ? (
        <p className="mt-3 text-[15px] text-muted">
          Спикеры появятся, когда запись будет распознана на сервере.
        </p>
      ) : (
        <ul className="mt-4 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onSelect(null)}
              aria-pressed={selectedId === null}
              className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left transition-colors ${
                selectedId === null
                  ? "bg-tint text-brand-ink"
                  : "text-ink hover:bg-soft"
              }`}
            >
              <List className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="text-[17px] font-semibold">Все спикеры</span>
              {selectedId === null && (
                <Check className="ml-auto size-5 text-brand" strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </li>

          {speakers.map((speaker, index) => {
            const tone = speakerTone(index);
            const selected = selectedId === speaker.id;
            return (
              <li key={speaker.id}>
                <button
                  type="button"
                  onClick={() => onSelect(selected ? null : speaker.id)}
                  aria-pressed={selected}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    selected ? "bg-tint" : "hover:bg-soft"
                  }`}
                >
                  <span
                    className={`flex h-[27px] w-8 shrink-0 items-center justify-center rounded-md text-[13px] font-bold tabular-nums ${tone.badge}`}
                    aria-hidden="true"
                  >
                    {speakerNumber(index)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[19px] leading-tight font-bold text-ink">
                      {speaker.name}
                    </span>
                    <span className="mt-0.5 block text-[14px] text-muted">
                      {speaker.duration} · {speaker.share}% записи
                    </span>
                  </span>
                  {selected && (
                    <Check className="ml-auto size-5 shrink-0 text-brand" strokeWidth={2.2} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
