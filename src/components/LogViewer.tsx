import { Search, Trash2, WrapText } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Badge, BadgeTone } from "./Badge";
import { SegmentedControl } from "./SegmentedControl";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  source?: string;
  message: string;
}

export interface LogViewerProps {
  logs: readonly LogEntry[];
  onClear?: () => void;
  maxHeight?: number;
  className?: string;
}

const LEVEL_TONE: Record<LogLevel, BadgeTone> = {
  debug: "neutral",
  info: "accent",
  warn: "warning",
  error: "danger",
};

export function LogViewer({
  logs,
  onClear,
  maxHeight = 320,
  className,
}: LogViewerProps) {
  const [levelFilter, setLevelFilter] = useState<"all" | LogLevel>("all");
  const [query, setQuery] = useState("");
  const [wrap, setWrap] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((item) => {
      if (levelFilter !== "all" && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.message.toLowerCase().includes(q) ||
        (item.source?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [logs, levelFilter, query]);

  return (
    <div className={cn("rounded-[20px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden", className)}>
      <div className="px-3.5 py-2.5 border-b border-[var(--divider)] bg-[var(--surface)]/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[180px]">
          <div className="flex items-center gap-2 px-2.5 h-8 rounded-[10px] bg-[var(--input)] border border-[var(--border)] flex-1 max-w-[240px]">
            <Search className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Фильтр логов..."
              className="w-full min-w-0 bg-transparent text-[12px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
            />
          </div>
          <SegmentedControl
            value={levelFilter}
            onChange={(v) => setLevelFilter(v as "all" | LogLevel)}
            options={[
              { id: "all", label: "Все" },
              { id: "info", label: "Info" },
              { id: "warn", label: "Warn" },
              { id: "error", label: "Error" },
            ]}
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWrap((w) => !w)}
            aria-pressed={wrap}
            aria-label="Перенос строк"
            className={cn(
              "h-8 px-2.5 rounded-[10px] text-[12px] font-medium inline-flex items-center gap-1.5 border transition-colors cursor-pointer",
              wrap
                ? "bg-[var(--accent-soft)] border-[var(--accent-ink)]/30 text-[var(--accent-ink)]"
                : "bg-[var(--input)] border-[var(--border)] text-[var(--secondary)]",
            )}
          >
            <WrapText className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Перенос</span>
          </button>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Очистить логи"
              className="h-8 px-2.5 rounded-[10px] bg-[var(--input)] border border-[var(--border)] text-[12px] font-medium text-[var(--secondary)] hover:text-[var(--danger)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Очистить</span>
            </button>
          )}
        </div>
      </div>

      <div
        style={{ maxHeight }}
        className="overflow-y-auto orb-scrollbar p-3 font-mono text-[12px] leading-[18px] space-y-1 bg-[var(--input)]/40"
      >
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-[var(--muted)] font-sans">Записей не найдено</p>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className={cn(
                "flex items-baseline gap-2.5 px-2 py-1 rounded-[8px] hover:bg-[var(--raised)]",
                wrap ? "whitespace-pre-wrap break-words" : "whitespace-nowrap",
              )}
            >
              <span className="text-[var(--muted)] tabular-nums shrink-0">{entry.timestamp}</span>
              <Badge tone={LEVEL_TONE[entry.level]} className="shrink-0 uppercase text-[10px]">
                {entry.level}
              </Badge>
              {entry.source && (
                <span className="text-[var(--accent-ink)] shrink-0">[{entry.source}]</span>
              )}
              <span className="text-[var(--text)] min-w-0 flex-1">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
