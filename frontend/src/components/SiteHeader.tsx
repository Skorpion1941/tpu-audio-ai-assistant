"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, Search, User } from "lucide-react";
import { HeaderLogo } from "@/components/Logo";
import { CURRENT_USER_NAME } from "@/lib/currentUser";

type Props = {
  userName?: string;
  userRole?: string;
  onLogout?: () => void;
};

export function SiteHeader({
  userName = CURRENT_USER_NAME,
  userRole,
  onLogout,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  return (
    <header className="relative z-30 bg-brand">
      <div className="mx-auto flex h-12 max-w-[1920px] items-center gap-4 px-6">
        <Link
          href="/"
          className="shrink-0"
          aria-label="Диктофон.ТПУ — на главную"
        >
          <HeaderLogo />
        </Link>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="absolute left-1/2 hidden h-[30px] w-[720px] -translate-x-1/2 items-center gap-2 rounded-[15px] bg-white px-4 sm:flex"
        >
          <Search className="size-[19px] shrink-0 text-muted" strokeWidth={1.8} />
          <input
            type="search"
            placeholder="Поиск по записям и папкам"
            aria-label="Поиск по записям и папкам"
            className="w-full bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
          />
        </form>

        <div ref={menuRef} className="relative ml-auto flex items-center gap-2">
          <div className="hidden text-right text-[15px] leading-[1.15] text-white sm:block">
            {userRole && <span className="block text-white/90">{userRole}</span>}
            <span className="block font-semibold">{userName}</span>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Меню профиля"
            className="flex size-12 items-center justify-center rounded-full transition-colors hover:bg-white/70"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-white">
              <User className="size-5 text-brand-ink" strokeWidth={1.8} />
            </span>
          </button>

          {menuOpen && (
            <div className="absolute top-[60px] right-0">
              <div className="relative -top-px ml-auto mr-[54px] size-[18px] rotate-45 bg-black" />
              <div
                role="menu"
                className="relative -mt-[9px] w-[156px] bg-black pt-3 pb-3 pl-3"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout?.();
                  }}
                  className="flex h-12 w-[204px] items-center justify-center gap-2 bg-brand text-[20px] leading-none font-bold text-white uppercase transition-colors hover:bg-brand-hover"
                >
                  Выйти
                  <LogOut className="size-5" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
