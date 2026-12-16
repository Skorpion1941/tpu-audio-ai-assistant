"use client";

import { Check, ChevronDown, Ellipsis, CircleAlert, Mic } from "lucide-react";
import { WaveIcon } from "@/components/FoldersPanel";
import type { RecordStatus, Recording } from "@/lib/api";

export type { RecordStatus, Recording };

export function StatusBadge({ status }: { status: RecordStatus }) {
  if (status === "done") {
    return (
      <span className="inline-flex h-7 items-center gap-1 rounded-full bg-tint px-3 text-[15px] text-brand">
        <Check className="size-4" strokeWidth={2} aria-hidden="true" />
        Готово
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex h-7 items-center gap-1 rounded-full bg-[#ffe3e7] px-3 text-[15px] text-danger">
        <CircleAlert className="size-4" strokeWidth={1.8} aria-hidden="true" />
        Ошибка
      </span>
    );
  }
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-warn-bg px-3 text-[15px] text-warn-ink">
      <CircleAlert className="size-4" strokeWidth={1.8} aria-hidden="true" />
      В обработке
    </span>
  );
}

export function RecordsTable({
  records,
  onOpen,
  onActions,
}: {
  records: Recording[];
  onOpen: (rec: Recording) => void;
  onActions: (rec: Recording) => void;
}) {
  return (
    <div className="h-full bg-white">
      <div className="scroll-thin max-h-[504px] overflow-y-auto">
        {records.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-tint">
              <Mic className="size-6 text-brand" strokeWidth={1.8} />
            </span>
            <p className="mt-4 text-[17px] font-semibold text-ink">
              Записей пока нет
            </p>
            <p className="mt-1 max-w-[320px] text-[15px] text-muted">
              Загрузите аудиофайл или начните запись с микрофона — записи
              появятся здесь.
            </p>
          </div>
        ) : (
          <>
            <table className="table-fixed border-separate border-spacing-0 text-left">
              <colgroup>
                <col className="w-[192px]" />
                <col className="w-[208px]" />
                <col className="w-[104px]" />
                <col className="w-[172px]" />
                <col className="w-[140px]" />
                <col className="w-[120px]" />
              </colgroup>
              <thead className="sticky top-0 z-10">
                <tr className="bg-head text-[15px] text-muted">
                  <th scope="col" className="h-12 px-6 font-normal">
                    Название
                  </th>
                  <th scope="col" className="h-12 font-normal">
                    Дата создания
                  </th>
                  <th scope="col" className="h-12 font-normal">
                    Длительность
                  </th>
                  <th scope="col" className="h-12 font-normal">
                    Статус
                  </th>
                  <th scope="col" className="h-12 pr-3" />
                  <th scope="col" className="h-12" />
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr
                    key={rec.id}
                    className="group transition-colors hover:bg-head"
                  >
                    <td className="border-b border-line px-6">
                      <button
                        type="button"
                        onClick={() => onOpen(rec)}
                        className="flex w-full items-center gap-3 text-left"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-tint">
                          <WaveIcon className="size-6 text-brand" />
                        </span>
                        <span className="truncate text-[17px] text-ink">
                          {rec.title}
                        </span>
                      </button>
                    </td>
                    <td className="h-[60px] border-b border-line text-[17px] text-muted">
                      {rec.createdAt}
                    </td>
                    <td className="h-[60px] border-b border-line text-[17px] text-muted">
                      {rec.duration}
                    </td>
                    <td className="h-[60px] border-b border-line">
                      <StatusBadge status={rec.status} />
                    </td>
                    <td className="h-[60px] border-b border-line pr-3">
                      <button
                        type="button"
                        onClick={() => onOpen(rec)}
                        className="h-[37px] w-[115px] rounded-lg border border-line bg-white text-[15px] font-medium text-brand transition-colors hover:border-brand hover:bg-tint"
                      >
                        Открыть
                      </button>
                    </td>
                    <td className="h-[60px] border-b border-line">
                      <button
                        type="button"
                        aria-label={`Действия с записью «${rec.title}»`}
                        onClick={() => onActions(rec)}
                        className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-tint hover:text-ink"
                      >
                        <Ellipsis className="size-5" strokeWidth={2} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="flex items-center justify-center gap-2 px-6 py-6 text-[15px] text-muted">
              <ChevronDown
                className="size-4"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              Это все записи
            </p>
          </>
        )}
      </div>
    </div>
  );
}
