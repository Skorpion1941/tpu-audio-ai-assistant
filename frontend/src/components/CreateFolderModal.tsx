"use client";

import { useEffect, useState } from "react";
import { FolderPlus, X } from "lucide-react";

export function CreateFolderModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (open) setName("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = () => {
    const value = name.trim();
    if (!value) return;
    onCreate(value);
    onClose();
  };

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
        aria-labelledby="create-folder-title"
        className="w-full max-w-[440px] bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.2)]"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="create-folder-title"
            className="flex items-center gap-2 text-[22px] leading-7 font-bold"
          >
            <FolderPlus className="size-6 text-brand" strokeWidth={1.8} aria-hidden="true" />
            Новая папка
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

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label className="block">
            <span className="text-[15px] font-semibold">Название папки</span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Семинары"
              className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-[15px] placeholder:text-muted focus:border-brand focus:outline-none"
            />
          </label>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 w-[120px] rounded-lg bg-ghost text-[15px] font-semibold text-white transition-colors hover:bg-[#9c9c9c]"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="h-10 w-[120px] rounded-lg bg-brand text-[15px] font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Создать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
