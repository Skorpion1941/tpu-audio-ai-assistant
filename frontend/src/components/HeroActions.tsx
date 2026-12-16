"use client";

import { useRef, useState } from "react";
import { Link2, Mic, Upload } from "lucide-react";

/** Декоративный силуэт документа из макета — рисуется за текстом зоны загрузки. */
function DocumentArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="760 310 168 192"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M902.153 438.303L920.799 345.7C921.889 340.286 918.384 335.013 912.97 333.923L829.853 317.187C827.25 316.662 824.546 317.195 822.337 318.666L791.229 339.379C789.024 340.847 787.491 343.131 786.968 345.728L762.974 464.891C761.884 470.305 765.389 475.578 770.803 476.668L880.861 498.829C886.276 499.92 891.548 496.414 892.639 491L894.491 481.8M902.153 438.303L917.65 441.423C923.064 442.513 926.569 447.786 925.479 453.2L920.711 476.879C919.621 482.293 914.348 485.798 908.934 484.708L894.491 481.8M902.153 438.303L888.764 435.607C883.35 434.517 878.077 438.022 876.987 443.436L872.219 467.115C871.129 472.529 874.634 477.802 880.048 478.892L894.491 481.8M882.726 453.066L895.146 467.651L916.681 453.312"
        stroke="currentColor"
        strokeWidth={10}
        strokeLinecap="round"
        strokeOpacity={0.3}
      />
    </svg>
  );
}

function UploadCard({
  onFiles,
  active,
}: {
  onFiles: (files: FileList) => void;
  active: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div className="relative flex-1 bg-white p-3">
      <div
        role="button"
        tabIndex={0}
        aria-label="Загрузить файлы: перетащите или нажмите"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
        }}
        className={`dashed-frame relative h-full overflow-hidden px-[29px] pt-[30px] pb-[34px] transition-colors ${
          dragging ? "bg-tint" : active ? "bg-white" : "bg-white"
        }`}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <rect className="dashed-frame__ring" />
        </svg>
        <DocumentArt className="pointer-events-none absolute right-0 bottom-0 h-[192px] w-[168px] text-black" />
        <div className="relative flex items-start gap-2">
          <Upload className="mt-0.5 size-[21px] shrink-0 text-brand" strokeWidth={1.8} />
          <div>
            <p className="text-[22px] leading-7 font-bold">Перетащите файлы сюда</p>
            <p className="mt-1 pl-[3px] text-[15px] leading-[19px] text-muted">
              или нажмите, чтобы загрузить
            </p>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && onFiles(e.target.files)}
        />
      </div>
    </div>
  );
}

export function HeroActions({
  onFiles,
  onRecord,
  link,
  onLinkChange,
  onRecognize,
  active,
}: {
  onFiles: (files: FileList) => void;
  onRecord: () => void;
  link: string;
  onLinkChange: (v: string) => void;
  onRecognize: () => void;
  active: boolean;
}) {
  return (
    <div className="flex h-[288px] flex-col gap-3 lg:flex-row lg:gap-0">
      <UploadCard onFiles={onFiles} active={active} />

      <section className="relative flex w-full flex-col justify-between bg-black px-3 pt-3 pb-[18px] lg:w-[324px] lg:shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-12 items-center justify-center rounded-xl bg-brand">
              <Mic className="size-6 text-white" strokeWidth={1.8} />
            </span>
            <h2 className="text-[22px] leading-7 font-bold text-white">
              Записать аудио
            </h2>
          </div>
          <p className="mt-6 text-[19px] leading-[23px] font-bold text-white">
            Начните запись с микрофона
          </p>
        </div>
        <button
          type="button"
          onClick={onRecord}
          className="flex h-12 w-full items-center justify-center rounded-[9px] bg-white px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-tint focus-visible:outline-brand"
        >
          <span className="mr-2 size-2 shrink-0 rounded-full bg-brand" />
          Начать запись
        </button>
      </section>

      <section className="flex w-full flex-col justify-between bg-brand px-3 pt-3 pb-[18px] lg:w-[324px] lg:shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-12 items-center justify-center rounded-xl bg-black">
              <Link2 className="size-6 text-white" strokeWidth={1.8} />
            </span>
            <h2 className="text-[21px] leading-7 font-bold whitespace-nowrap text-white">
              Распознать по ссылке
            </h2>
          </div>
          <p className="mt-6 text-[19px] leading-[23px] font-bold text-white">
            Добавьте ссылку на аудио или видео
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <input
            type="url"
            value={link}
            onChange={(e) => onLinkChange(e.target.value)}
            placeholder="Вставить ссылку"
            aria-label="Ссылка на аудио или видео"
            className="h-12 w-full rounded-[8.5px] border border-line bg-white px-4 text-[15px] text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onRecognize}
            className="h-12 w-full rounded-[9px] bg-white text-[15px] font-semibold text-ink transition-colors hover:bg-tint focus-visible:outline-brand"
          >
            Распознать
          </button>
        </div>
      </section>
    </div>
  );
}
