"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroActions } from "@/components/HeroActions";
import {
  FolderTree,
  FoldersBar,
  RecentBar,
} from "@/components/FoldersPanel";
import { AccessModal } from "@/components/AccessModal";
import { RecordModal } from "@/components/RecordModal";
import { CreateFolderModal } from "@/components/CreateFolderModal";
import { RecordsTable } from "@/components/RecordsTable";
import {
  fetchFolders,
  fetchRecordings,
  type FolderNode,
  type Recording,
} from "@/lib/api";
import { rememberRecording } from "@/lib/recordingCache";

type SortOrder = "new" | "old";

const SORT_LABEL: Record<SortOrder, string> = {
  new: "Сначала новые",
  old: "Сначала старые",
};

function findFolder(nodes: FolderNode[], id: string): FolderNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findFolder(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function renameFolderNode(
  nodes: FolderNode[],
  id: string,
  name: string,
): FolderNode[] {
  return nodes.map((node) => {
    if (node.id === id) return { ...node, name };
    if (node.children) {
      return { ...node, children: renameFolderNode(node.children, id, name) };
    }
    return node;
  });
}

export default function HomePage() {
  const router = useRouter();
  const [folders, setFolders] = useState<FolderNode[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [selectedFolder, setSelectedFolder] = useState("all");
  const [foldersOpen, setFoldersOpen] = useState(true);
  const [foldersCollapsed, setFoldersCollapsed] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(true);

  const [sort, setSort] = useState<SortOrder>("new");
  const [records, setRecords] = useState<Recording[]>([]);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const [link, setLink] = useState("");

  const [accessFolder, setAccessFolder] = useState<string | null>(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const [createFolderOpen, setCreateFolderOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchFolders(), fetchRecordings()]).then(
      ([loadedFolders, loadedRecords]) => {
        if (cancelled) return;
        setFolders(loadedFolders);
        setRecords(loadedRecords);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const activeFolderName = useMemo(() => {
    if (selectedFolder === "all") return "Все записи";
    return findFolder(folders, selectedFolder)?.name ?? "Все записи";
  }, [folders, selectedFolder]);

  const sortedRecords = useMemo(() => {
    if (sort === "old") return [...records].reverse();
    return records;
  }, [records, sort]);

  const toggleFolder = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const addFiles = useCallback((files: FileList) => {
    setUploaded((prev) => [...prev, ...Array.from(files).map((f) => f.name)]);
  }, []);

  const addRecord = useCallback(
    (title: string, duration: string, audioUrl?: string) => {
      const now = new Date();
      const created = `${now.toLocaleDateString("ru-RU")}, ${now.toLocaleTimeString(
        "ru-RU",
        { hour: "2-digit", minute: "2-digit" },
      )}`;
      const record: Recording = {
        id: `r-${Date.now()}`,
        title,
        createdAt: created,
        duration,
        status: "processing",
        audioUrl,
      };
      rememberRecording(record);
      setRecords((prev) => [record, ...prev]);
    },
    [],
  );

  const openRecording = useCallback(
    (rec: Recording) => {
      rememberRecording(rec);
      router.push(`/recordings/?id=${encodeURIComponent(rec.id)}`);
    },
    [router],
  );

  const createFolder = useCallback((name: string) => {
    const id = `folder-${Date.now()}`;
    setFolders((prev) => [...prev, { id, name, count: 0 }]);
    setSelectedFolder(id);
    setFoldersOpen(true);
    setFoldersCollapsed(false);
  }, []);

  const renameFolder = useCallback((id: string, name: string) => {
    setFolders((prev) => renameFolderNode(prev, id, name));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1920px] min-h-[1025px] flex-1 px-6 pt-[31px] pb-[36px]">
        <div className="mx-auto w-full max-w-[1248px]">
          <h1 className="text-[32px] leading-[1.2] font-extrabold tracking-[-0.01em] text-black sm:text-[46px] sm:leading-[1.2]">
            Записывайте, расшифровывайте
            <br className="hidden sm:block" /> и управляйте своими записями
          </h1>

          <div className="mt-[22px]">
            <HeroActions
              onFiles={addFiles}
              onRecord={() => setRecordOpen(true)}
              link={link}
              onLinkChange={setLink}
              onRecognize={() => {
                if (!link.trim()) return;
                addRecord(`Запись по ссылке`, "00:00");
                setLink("");
              }}
              active={Boolean(uploaded.length)}
            />
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
            <section aria-label="Папки">
              <FoldersBar
                open={foldersOpen}
                onToggle={() => setFoldersOpen((v) => !v)}
              />
              {foldersOpen && (
                <FolderTree
                  folders={folders}
                  totalRecords={records.length}
                  expanded={expanded}
                  selectedId={selectedFolder}
                  onToggle={toggleFolder}
                  onSelect={setSelectedFolder}
                  onCreate={() => setCreateFolderOpen(true)}
                  onShare={(node) => setAccessFolder(node.name)}
                  onRename={renameFolder}
                  collapsed={foldersCollapsed}
                  onToggleAll={() => setFoldersCollapsed((v) => !v)}
                />
              )}
            </section>

            <section aria-label="Последние записи">
              <RecentBar
                open={recordsOpen}
                onToggle={() => setRecordsOpen((v) => !v)}
                sortLabel={SORT_LABEL[sort]}
                onSort={() => setSort((s) => (s === "new" ? "old" : "new"))}
              />
              {recordsOpen && (
                <RecordsTable
                  records={sortedRecords}
                  onOpen={openRecording}
                  onActions={openRecording}
                />
              )}
            </section>
          </div>

          <p className="sr-only" aria-live="polite">
            Выбран раздел: {activeFolderName}. Записей: {records.length}.
          </p>
        </div>
      </main>

      <SiteFooter />

      <AccessModal
        folderName={accessFolder ?? ""}
        open={accessFolder !== null}
        onClose={() => setAccessFolder(null)}
      />
      <RecordModal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        onCreate={addRecord}
      />
      <CreateFolderModal
        open={createFolderOpen}
        onClose={() => setCreateFolderOpen(false)}
        onCreate={createFolder}
      />
    </div>
  );
}
