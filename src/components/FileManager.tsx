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
    <div className={cn("orb:rounded-[20px] orb:bg-[var(--raised)] orb:border orb:border-[var(--border)] orb:overflow-hidden", className)}>
      <div className="orb:px-4 orb:py-3 orb:border-b orb:border-[var(--divider)] orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-3 orb:bg-[var(--surface)]/60">
        <nav aria-label="Путь" className="orb:flex orb:items-center orb:gap-1 orb:text-[13px] orb:min-w-0 orb:overflow-x-auto orb-scrollbar">
          {path.map((segment, idx) => {
            const isLast = idx === path.length - 1;
            return (
              <span key={`${segment}-${idx}`} className="orb:inline-flex orb:items-center orb:gap-1 orb:shrink-0">
                {idx > 0 && <ChevronRight className="orb:w-3.5 orb:h-3.5 orb:text-[var(--muted)]" aria-hidden="true" />}
                <button
                  type="button"
                  disabled={isLast || !onNavigatePath}
                  onClick={() => onNavigatePath?.(path.slice(0, idx + 1))}
                  className={cn(
                    "orb:px-2 orb:py-1 orb:rounded-[8px] orb:transition-colors",
                    isLast
                      ? "orb:font-semibold orb:text-[var(--heading)]"
                      : "orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:cursor-pointer",
                  )}
                >
                  {segment}
                </button>
              </span>
            );
          })}
        </nav>

        <div className="orb:flex orb:items-center orb:gap-2 orb:shrink-0">
          {toolbarEnd}
          <SegmentedControl
            value={view}
            onChange={(v) => setView(v as "list" | "grid")}
            options={[
              { id: "list", label: "Список", icon: <List className="orb:w-3.5 orb:h-3.5" /> },
              { id: "grid", label: "Сетка", icon: <LayoutGrid className="orb:w-3.5 orb:h-3.5" /> },
            ]}
          />
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="orb:p-6">
          <EmptyState icon={Folder} title="Папка пуста" description="В этой директории нет файлов." />
        </div>
      ) : view === "grid" ? (
        <div className="orb:p-4 orb:grid orb:grid-cols-2 orb:sm:grid-cols-3 orb:md:grid-cols-4 orb:gap-3">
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
                  "orb:p-3 orb:rounded-[14px] orb:border orb:text-left orb:flex orb:flex-col orb:gap-2 orb:transition-colors orb:cursor-pointer",
                  selected
                    ? "orb:bg-[var(--accent-soft)] orb:border-[var(--accent-ink)]/40"
                    : "orb:bg-[var(--input)]/50 orb:border-[var(--border)] orb:hover:bg-[var(--input)]",
                )}
              >
                <Icon
                  className={cn(
                    "orb:w-6 orb:h-6",
                    entry.kind === "folder" ? "orb:text-[var(--accent-ink)]" : "orb:text-[var(--secondary)]",
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="orb:text-[13px] orb:font-medium orb:text-[var(--text)] orb:truncate orb:w-full">
                  {entry.name}
                </span>
                {entry.size && (
                  <span className="orb:text-[11px] orb:text-[var(--muted)] tabular-nums">{entry.size}</span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <ul className="orb:divide-y orb:divide-[var(--divider)]">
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
                    "orb:w-full orb:px-4 orb:py-2.5 orb:flex orb:items-center orb:justify-between orb:gap-3 orb:text-left orb:transition-colors orb:cursor-pointer",
                    selected ? "orb:bg-[var(--accent-soft)]/50" : "orb:hover:bg-[var(--input)]/60",
                  )}
                >
                  <span className="orb:flex orb:items-center orb:gap-2.5 orb:min-w-0">
                    <Icon
                      className={cn(
                        "orb:w-4 orb:h-4 orb:shrink-0",
                        entry.kind === "folder" ? "orb:text-[var(--accent-ink)]" : "orb:text-[var(--secondary)]",
                      )}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="orb:text-[13px] orb:font-medium orb:text-[var(--text)] orb:truncate">
                      {entry.name}
                    </span>
                  </span>
                  <span className="orb:flex orb:items-center orb:gap-4 orb:text-[12px] orb:text-[var(--muted)] tabular-nums orb:shrink-0">
                    {entry.size && <span>{entry.size}</span>}
                    {entry.updatedAt && <span className="orb:hidden orb:sm:inline">{entry.updatedAt}</span>}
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
