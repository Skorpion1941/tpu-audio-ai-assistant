"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Trash2, User, X } from "lucide-react";

type Member = {
  id: string;
  name: string;
  role: "owner" | "editor" | "viewer";
};

function Select({
  value,
  onChange,
  options,
  width,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  width: number;
  label: string;
}) {
  return (
    <div className="relative" style={{ width }}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[35px] w-full appearance-none border border-[#7b7b7b] bg-white pl-3 pr-8 text-[15px] text-black focus:border-black focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 16 16"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.5 6.5 8 10l3.5-3.5"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function AccessModal({
  folderName,
  open,
  onClose,
}: {
  folderName: string;
  open: boolean;
  onClose: () => void;
}) {
  const [members, setMembers] = useState<Member[]>([]);
  const [invite, setInvite] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const visible = members.filter((m) =>
    m.name.toLowerCase().includes(memberQuery.trim().toLowerCase()),
  );

  const addMembers = () => {
    const emails = invite
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
    if (!emails.length) return;
    setMembers((prev) => [
      ...prev,
      ...emails.map((name, i) => ({
        id: `new-${Date.now()}-${i}`,
        name,
        role: "viewer" as const,
      })),
    ]);
    setInvite("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/20 px-4 pt-[131px] pb-10"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="access-modal-title"
        tabIndex={-1}
        className="w-full max-w-[780px] bg-white px-6 py-[34px] shadow-[0_10px_40px_rgba(0,0,0,0.12)] outline-none"
      >
        <h2
          id="access-modal-title"
          className="text-[26px] leading-[32px] font-bold"
        >
          Настройка доступа к папке “{folderName}”
        </h2>

        <section className="mt-8">
          <h3 className="text-[19px] leading-6 font-bold">Пригласить по email</h3>
          <div className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={invite}
              onChange={(e) => setInvite(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addMembers();
                }
              }}
              placeholder="Введите один или несколько email через запятую"
              aria-label="Email приглашаемого"
              className="h-[35px] min-w-0 flex-1 border border-black bg-white px-3 text-[15px] placeholder:text-[#9f9f9f] focus:outline-none focus:ring-1 focus:ring-black"
            />
            <button
              type="button"
              onClick={addMembers}
              className="h-9 w-[156px] shrink-0 rounded-lg bg-brand text-[15px] font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Добавить
            </button>
          </div>
        </section>

        <hr className="mt-7 border-t border-[#d4d4d4]" />

        <section className="mt-7">
          <div className="flex flex-wrap items-center gap-5">
            <h3 className="text-[19px] leading-6 font-bold">
              Участники ({members.length} из 100)
            </h3>
            <label className="flex items-center gap-2.5 text-[17px] text-[#8b8b8b]">
              <Search className="size-[22px]" strokeWidth={1.8} aria-hidden="true" />
              <span className="sr-only">Поиск участника</span>
              <input
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="Поиск участника"
                className="w-[220px] bg-transparent placeholder:text-[#8b8b8b] focus:outline-none"
              />
            </label>
          </div>

          <ul className="mt-4">
            {visible.map((m) => (
              <li key={m.id} className="flex h-[78px] items-center gap-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d9d9d9]">
                  <User className="size-6 text-black" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[17px]">
                  {m.name}
                </span>

                {m.role === "owner" ? (
                  <span className="flex h-[26px] w-[108px] items-center justify-center bg-tint text-[15px] text-black">
                    Владелец
                  </span>
                ) : (
                  <div className="flex items-center gap-7">
                    <Select
                      label={`Роль участника ${m.name}`}
                      width={191}
                      value={m.role}
                      onChange={(v) =>
                        setMembers((prev) =>
                          prev.map((x) =>
                            x.id === m.id
                              ? { ...x, role: v as Member["role"] }
                              : x,
                          ),
                        )
                      }
                      options={[
                        { value: "editor", label: "Редактирование" },
                        { value: "viewer", label: "Просмотр" },
                      ]}
                    />
                    <button
                      type="button"
                      aria-label={`Удалить ${m.name}`}
                      onClick={() =>
                        setMembers((prev) => prev.filter((x) => x.id !== m.id))
                      }
                      className="text-black transition-opacity hover:opacity-60"
                    >
                      <X className="size-[22px]" strokeWidth={1.6} />
                    </button>
                  </div>
                )}
              </li>
            ))}
            {!visible.length && (
              <li className="py-6 text-[15px] text-muted">Участники не найдены</li>
            )}
          </ul>
        </section>

        <hr className="mt-3 border-t border-[#d4d4d4]" />

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 text-[17px] text-danger transition-opacity hover:opacity-70"
          >
            <Trash2 className="size-[22px]" strokeWidth={1.6} aria-hidden="true" />
            Удалить папку
          </button>

          <div className="ml-auto flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-[120px] rounded-lg bg-ghost text-[15px] font-semibold text-white transition-colors hover:bg-[#9c9c9c]"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 w-[120px] rounded-lg bg-brand text-[15px] font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
