"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, ArrowUpDown } from "lucide-react";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  MoreHorizontal,
  Plus,
} from "lucide-react";

import type { FolderNode } from "@/lib/api";

export type { FolderNode };

export function FolderIcon({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  const Icon = open ? FolderOpen : Folder;
  return <Icon className={className} strokeWidth={1.8} />;
}

type RowProps = {
  node: FolderNode;
  depth: number;
  expanded: Set<string>;
  selectedId: string;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  onShare: (node: FolderNode) => void;
  onRename: (id: string, name: string) => void;
};

function FolderRow({
  node,
  depth,
  expanded,
  selectedId,
  onToggle,
  onSelect,
  onShare,
  onRename,
}: RowProps) {
  const hasChildren = !!node.children?.length;
  const isOpen = expanded.has(node.id);
  const isSelected = selectedId === node.id;

  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(node.name);
  const rowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(node.name);
  }, [node.name]);

  // Клик мимо меню и Escape его закрывают.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!rowRef.current?.contains(e.target as Node)) setMenuOpen(false);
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

  useEffect(() => {
    if (renaming) inputRef.current?.select();
  }, [renaming]);

  const startRename = () => {
    setMenuOpen(false);
    setDraft(node.name);
    setRenaming(true);
  };

  const commitRename = () => {
    setRenaming(false);
    const next = draft.trim();
    if (next && next !== node.name) onRename(node.id, next);
  };

  return (
    <>
      <li>
        <div
          ref={rowRef}
          role="treeitem"
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-selected={isSelected}
          tabIndex={0}
          onClick={() => {
            if (renaming) return;
            onSelect(node.id);
            if (hasChildren) onToggle(node.id);
          }}
          onKeyDown={(e) => {
            if (renaming) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(node.id);
              if (hasChildren) onToggle(node.id);
            }
          }}
          className={`group flex h-[60px] cursor-pointer items-center rounded-lg pr-2 text-[17px] transition-colors ${
            isSelected
              ? "bg-tint font-semibold text-brand"
              : "text-ink hover:bg-tint/60"
          }`}
          style={{ paddingLeft: 12 + depth * 40 }}
        >
          <span className="flex w-6 shrink-0 items-center justify-center text-muted">
            {hasChildren ? (
              isOpen ? (
                <ChevronDown className="size-[18px]" strokeWidth={1.8} />
              ) : (
                <ChevronRight className="size-[18px]" strokeWidth={1.8} />
              )
            ) : null}
          </span>

          <FolderIcon
            open={isOpen || isSelected}
            className={`size-6 shrink-0 ${
              isSelected ? "text-brand" : "text-muted"
            }`}
          />

          {renaming ? (
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitRename}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRename();
                }
                if (e.key === "Escape") {
                  setDraft(node.name);
                  setRenaming(false);
                }
              }}
              aria-label={`Новое название папки «${node.name}»`}
              className="ml-3 h-8 min-w-0 flex-1 rounded border border-brand bg-white px-2 text-[17px] font-normal text-ink focus:outline-none"
            />
          ) : (
            <span className="ml-3 truncate">{node.name}</span>
          )}

          {!renaming && (
            <>
              <span
                className={`ml-auto text-[15px] ${
                  isSelected ? "text-brand" : "text-muted"
                }`}
              >
                {node.count}
              </span>

              <div className="relative ml-2 shrink-0">
                <button
                  type="button"
                  title="Действия с папкой"
                  aria-label={`Действия с папкой «${node.name}»`}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen((v) => !v);
                  }}
                  className={`flex size-7 items-center justify-center rounded-md text-muted transition hover:bg-white hover:text-ink group-focus-within:opacity-100 ${
                    menuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <MoreHorizontal className="size-5" strokeWidth={2} />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-8 right-0 z-20 w-[196px] bg-white py-1.5 shadow-[0_8px_28px_rgba(23,44,49,0.18)]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={startRename}
                      className="flex w-full items-center px-4 py-2.5 text-left text-[15px] text-ink transition-colors hover:bg-soft"
                    >
                      Переименовать
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onShare(node);
                      }}
                      className="flex w-full items-center px-4 py-2.5 text-left text-[15px] text-ink transition-colors hover:bg-soft"
                    >
                      Настроить доступ
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </li>

      {hasChildren && isOpen
        ? node.children!.map((child) => (
            <FolderRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              selectedId={selectedId}
              onToggle={onToggle}
              onSelect={onSelect}
              onShare={onShare}
              onRename={onRename}
            />
          ))
        : null}
    </>
  );
}

export function FolderTree({
  folders,
  totalRecords,
  expanded,
  selectedId,
  onCreate,
  onToggle,
  onSelect,
  onShare,
  onRename,
  collapsed,
  onToggleAll,
}: {
  folders: FolderNode[];
  totalRecords: number;
  expanded: Set<string>;
  selectedId: string;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onShare: (node: FolderNode) => void;
  onRename: (id: string, name: string) => void;
  collapsed: boolean;
  onToggleAll: () => void;
}) {
  return (
    <div className="bg-white px-3 pt-0 pb-3">
      <button
        type="button"
        onClick={onCreate}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand text-[17px] font-semibold text-white transition-colors hover:bg-brand-hover"
      >
        <Plus className="size-5" strokeWidth={2} />
        Создать папку
      </button>

      <ul role="tree" aria-label="Папки" className="mt-2">
        <li>
          <div
            role="treeitem"
            aria-selected={selectedId === "all"}
            aria-expanded={!collapsed}
            tabIndex={0}
            onClick={() => {
              onSelect("all");
              onToggleAll();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect("all");
                onToggleAll();
              }
            }}
            className={`flex h-12 cursor-pointer items-center rounded-lg px-3 text-[17px] font-semibold transition-colors ${
              selectedId === "all" ? "bg-tint text-brand" : "text-ink hover:bg-tint/60"
            }`}
          >
            <ChevronDown
              className={`size-[18px] text-muted transition-transform ${
                collapsed ? "-rotate-90" : ""
              }`}
              strokeWidth={1.8}
            />
            <FolderIcon
              open
              className={`ml-1 size-6 ${
                selectedId === "all" ? "text-brand" : "text-muted"
              }`}
            />
            <span className="ml-3">Все записи</span>
            <span className="ml-auto text-[15px] font-normal text-muted">
              {totalRecords}
            </span>
          </div>
        </li>

        {!collapsed &&
          folders.map((node) => (
            <FolderRow
              key={node.id}
              node={node}
              depth={0}
              expanded={expanded}
              selectedId={selectedId}
              onToggle={onToggle}
              onSelect={onSelect}
              onShare={onShare}
              onRename={onRename}
            />
          ))}
      </ul>

      {!collapsed && folders.length === 0 && (
        <p className="px-3 py-4 text-[15px] text-muted">
          Папок пока нет — создайте первую.
        </p>
      )}
    </div>
  );
}

/** Свёрнутая / развёрнутая полоска-аккордеон «Папки». */
export function FoldersBar({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`flex h-9 w-full items-center gap-3 bg-white px-4 text-[15px] text-ink transition-colors hover:bg-head ${
        open ? "rounded-t-lg" : "rounded-lg"
      }`}
    >
      <Folder className="size-[18px] text-muted" strokeWidth={1.8} />
      Папки
      <ChevronDown
        className={`ml-auto size-[18px] text-brand transition-transform ${
          open ? "rotate-180" : ""
        }`}
        strokeWidth={1.8}
      />
    </button>
  );
}

/** Свёрнутая / развёрнутая полоска-аккордеон «Последние записи». */
export function RecentBar({
  open,
  onToggle,
  sortLabel,
  onSort,
}: {
  open: boolean;
  onToggle: () => void;
  sortLabel: string;
  onSort: () => void;
}) {
  const [hoverSort, setHoverSort] = useState(false);
  return (
    <div
      className={`flex h-9 items-center bg-white text-[15px] ${
        open ? "rounded-t-lg" : "rounded-lg"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex h-full flex-1 items-center gap-3 px-4 text-ink transition-colors hover:bg-head"
      >
        <Clock className="size-[18px] shrink-0 text-black" strokeWidth={1.8} />
        Последние записи
        <ChevronDown
          className={`ml-auto size-[18px] text-brand transition-transform ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.8}
        />
      </button>

      {open && (
        <button
          type="button"
          onClick={onSort}
          onMouseEnter={() => setHoverSort(true)}
          onMouseLeave={() => setHoverSort(false)}
          className={`mr-6 flex h-[39px] items-center gap-2 rounded-lg border px-4 text-[15px] transition-colors ${
            hoverSort
              ? "border-brand-ink bg-tint text-brand-ink"
              : "border-line bg-white text-ink"
          }`}
        >
          <ArrowUpDown className="size-[18px]" strokeWidth={1.8} />
          {sortLabel}
        </button>
      )}
    </div>
  );
}

/** Волновая иконка записи. */
export function WaveIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
        <path d="M5 10v4" />
        <path d="M8.5 7.5v9" />
        <path d="M12 9.5v5" />
        <path d="M15.5 6.5v11" />
        <path d="M19 10v4" />
      </g>
    </svg>
  );
}
