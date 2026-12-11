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
    <div className={cn("orb:rounded-[20px] orb:border orb:border-[var(--border)] orb:bg-[var(--raised)] orb:overflow-hidden", className)}>
      <div className="orb:px-3.5 orb:py-2.5 orb:border-b orb:border-[var(--divider)] orb:bg-[var(--surface)]/70 orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
        <div className="orb:flex orb:items-center orb:gap-2 orb:flex-1 orb:min-w-[180px]">
          <div className="orb:flex orb:items-center orb:gap-2 orb:px-2.5 orb:h-8 orb:rounded-[10px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:flex-1 orb:max-w-[240px]">
            <Search className="orb:w-3.5 orb:h-3.5 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Фильтр логов..."
              className="orb:w-full orb:min-w-0 orb:bg-transparent orb:text-[12px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none"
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

        <div className="orb:flex orb:items-center orb:gap-1.5 orb:shrink-0">
          <button
            type="button"
            onClick={() => setWrap((w) => !w)}
            aria-pressed={wrap}
            aria-label="Перенос строк"
            className={cn(
              "orb:h-8 orb:px-2.5 orb:rounded-[10px] orb:text-[12px] orb:font-medium orb:inline-flex orb:items-center orb:gap-1.5 orb:border orb:transition-colors orb:cursor-pointer",
              wrap
                ? "orb:bg-[var(--accent-soft)] orb:border-[var(--accent-ink)]/30 orb:text-[var(--accent-ink)]"
                : "orb:bg-[var(--input)] orb:border-[var(--border)] orb:text-[var(--secondary)]",
            )}
          >
            <WrapText className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
            <span className="orb:hidden orb:sm:inline">Перенос</span>
          </button>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Очистить логи"
              className="orb:h-8 orb:px-2.5 orb:rounded-[10px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:text-[12px] orb:font-medium orb:text-[var(--secondary)] orb:hover:text-[var(--danger)] orb:inline-flex orb:items-center orb:gap-1.5 orb:transition-colors orb:cursor-pointer"
            >
              <Trash2 className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              <span className="orb:hidden orb:sm:inline">Очистить</span>
            </button>
          )}
        </div>
      </div>

      <div
        style={{ maxHeight }}
        className="orb:overflow-y-auto orb-scrollbar orb:p-3 orb:font-mono orb:text-[12px] orb:leading-[18px] orb:space-y-1 orb:bg-[var(--input)]/40"
      >
        {filtered.length === 0 ? (
          <p className="orb:py-6 orb:text-center orb:text-[var(--muted)] orb:font-sans">Записей не найдено</p>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className={cn(
                "orb:flex orb:items-baseline orb:gap-2.5 orb:px-2 orb:py-1 orb:rounded-[8px] orb:hover:bg-[var(--raised)]",
                wrap ? "orb:whitespace-pre-wrap orb:break-words" : "orb:whitespace-nowrap",
              )}
            >
              <span className="orb:text-[var(--muted)] tabular-nums orb:shrink-0">{entry.timestamp}</span>
              <Badge tone={LEVEL_TONE[entry.level]} className="orb:shrink-0 orb:uppercase orb:text-[10px]">
                {entry.level}
              </Badge>
              {entry.source && (
                <span className="orb:text-[var(--accent-ink)] orb:shrink-0">[{entry.source}]</span>
              )}
              <span className="orb:text-[var(--text)] orb:min-w-0 orb:flex-1">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
