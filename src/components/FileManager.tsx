import { ChevronRight, FileText, Folder, LayoutGrid, List } from "lucide-react";
import { ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { SegmentedControl } from "./SegmentedControl";
import { EmptyState } from "./States";

export interface FileEntry {
  id: string;
  name: string;
  kind: "folder" | "file";
  size?: string;
  updatedAt?: string;
}

export interface FileManagerProps {
  path: string[];
  entries: FileEntry[];
  selectedId?: string | null;
  onNavigatePath?: (nextPath: string[]) => void;
  onOpenEntry?: (entry: FileEntry) => void;
  onSelectEntry?: (entry: FileEntry) => void;
  toolbarEnd?: ReactNode;
  className?: string;
}

export function FileManager({
  path,
  entries,
  selectedId,
  onNavigatePath,
  onOpenEntry,
  onSelectEntry,
  toolbarEnd,
  className,
}: FileManagerProps) {
  const [view, setView] = useState<"list" | "grid">("list");

  return (
    <div className={cn("rounded-[20px] bg-[var(--raised)] border border-[var(--border)] overflow-hidden", className)}>
      <div className="px-4 py-3 border-b border-[var(--divider)] flex flex-wrap items-center justify-between gap-3 bg-[var(--surface)]/60">
        <nav aria-label="Путь" className="flex items-center gap-1 text-[13px] min-w-0 overflow-x-auto">
          {path.map((segment, idx) => {
            const isLast = idx === path.length - 1;
            return (
              <span key={`${segment}-${idx}`} className="inline-flex items-center gap-1 shrink-0">
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />}
                <button
                  type="button"
                  disabled={isLast || !onNavigatePath}
                  onClick={() => onNavigatePath?.(path.slice(0, idx + 1))}
                  className={cn(
                    "px-2 py-1 rounded-[8px] transition-colors",
                    isLast
                      ? "font-semibold text-[var(--heading)]"
                      : "text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] cursor-pointer",
                  )}
                >
                  {segment}
                </button>
              </span>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {toolbarEnd}
          <SegmentedControl
            value={view}
            onChange={(v) => setView(v as "list" | "grid")}
            options={[
              { id: "list", label: "Список", icon: <List className="w-3.5 h-3.5" /> },
              { id: "grid", label: "Сетка", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
            ]}
          />
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="p-6">
          <EmptyState icon={Folder} title="Папка пуста" description="В этой директории нет файлов." />
        </div>
      ) : view === "grid" ? (
        <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {entries.map((entry) => {
            const selected = selectedId === entry.id;
            const Icon = entry.kind === "folder" ? Folder : FileText;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectEntry?.(entry)}
                onDoubleClick={() => onOpenEntry?.(entry)}
                className={cn(
                  "p-3 rounded-[14px] border text-left flex flex-col gap-2 transition-colors cursor-pointer",
                  selected
                    ? "bg-[var(--accent-soft)] border-[var(--accent-ink)]/40"
                    : "bg-[var(--input)]/50 border-[var(--border)] hover:bg-[var(--input)]",
                )}
              >
                <Icon
                  className={cn(
                    "w-6 h-6",
                    entry.kind === "folder" ? "text-[var(--accent-ink)]" : "text-[var(--secondary)]",
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-[13px] font-medium text-[var(--text)] truncate w-full">
                  {entry.name}
                </span>
                {entry.size && (
                  <span className="text-[11px] text-[var(--muted)] tabular-nums">{entry.size}</span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--divider)]">
          {entries.map((entry) => {
            const selected = selectedId === entry.id;
            const Icon = entry.kind === "folder" ? Folder : FileText;
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => onSelectEntry?.(entry)}
                  onDoubleClick={() => onOpenEntry?.(entry)}
                  className={cn(
                    "w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer",
                    selected ? "bg-[var(--accent-soft)]/50" : "hover:bg-[var(--input)]/60",
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        entry.kind === "folder" ? "text-[var(--accent-ink)]" : "text-[var(--secondary)]",
                      )}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="text-[13px] font-medium text-[var(--text)] truncate">
                      {entry.name}
                    </span>
                  </span>
                  <span className="flex items-center gap-4 text-[12px] text-[var(--muted)] tabular-nums shrink-0">
                    {entry.size && <span>{entry.size}</span>}
                    {entry.updatedAt && <span className="hidden sm:inline">{entry.updatedAt}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
