import { Check, Copy, LayoutList, Search, Table2, Trash2, WrapText, X } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Badge, BadgeTone } from "./Badge";
import { SegmentedControl } from "./SegmentedControl";

export type LogLevel = "debug" | "info" | "warn" | "error" | "critical";
export type LogViewerMode = "compact" | "table";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  source?: string;
  requestId?: string;
  message: string;
  detail?: string | Record<string, unknown>;
}

export interface LogViewerProps {
  logs: readonly LogEntry[];
  onClear?: () => void;
  defaultViewMode?: LogViewerMode;
  maxHeight?: number;
  className?: string;
}

const LEVEL_TONE: Record<LogLevel, BadgeTone> = {
  debug: "neutral",
  info: "accent",
  warn: "warning",
  error: "danger",
  critical: "danger",
};

function formatEntryForCopy(entry: LogEntry): string {
  const payload = {
    timestamp: entry.timestamp,
    level: entry.level,
    ...(entry.source ? { source: entry.source } : {}),
    ...(entry.requestId ? { requestId: entry.requestId } : {}),
    message: entry.message,
    ...(entry.detail !== undefined ? { detail: entry.detail } : {}),
  };
  return JSON.stringify(payload, null, 2);
}

export function LogViewer({
  logs,
  onClear,
  defaultViewMode = "compact",
  maxHeight = 320,
  className,
}: LogViewerProps) {
  const [levelFilter, setLevelFilter] = useState<"all" | LogLevel>("all");
  const [query, setQuery] = useState("");
  const [wrap, setWrap] = useState(true);
  const [viewMode, setViewMode] = useState<LogViewerMode>(defaultViewMode);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((item) => {
      if (levelFilter !== "all" && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.message.toLowerCase().includes(q) ||
        (item.source?.toLowerCase().includes(q) ?? false) ||
        (item.requestId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [logs, levelFilter, query]);

  const selectedEntry = useMemo(
    () => (selectedId ? filtered.find((entry) => entry.id === selectedId) ?? null : null),
    [filtered, selectedId],
  );

  const handleCopy = async (entry: LogEntry) => {
    try {
      await navigator.clipboard?.writeText(formatEntryForCopy(entry));
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  };

  return (
    <div className={cn("orb:rounded-[20px] orb:border orb:border-[var(--border)] orb:bg-[var(--raised)] orb:overflow-hidden", className)}>
      <div className="orb:px-3.5 orb:py-2.5 orb:border-b orb:border-[var(--divider)] orb:bg-[var(--surface)]/70 orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:flex-1 orb:min-w-[180px]">
          <div className="orb:flex orb:items-center orb:gap-2 orb:px-2.5 orb:h-8 orb:rounded-[10px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:flex-1 orb:min-w-[140px] orb:max-w-[240px]">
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
              { id: "debug", label: "Debug" },
              { id: "info", label: "Info" },
              { id: "warn", label: "Warn" },
              { id: "error", label: "Error" },
              { id: "critical", label: "Critical" },
            ]}
          />
        </div>

        <div className="orb:flex orb:items-center orb:gap-1.5 orb:shrink-0">
          <div className="orb:inline-flex orb:items-center orb:rounded-[10px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("compact")}
              aria-pressed={viewMode === "compact"}
              aria-label="Компактный вид"
              className={cn(
                "orb:h-7 orb:px-2 orb:rounded-[8px] orb:text-[12px] orb:inline-flex orb:items-center orb:gap-1 orb:transition-colors orb:cursor-pointer",
                viewMode === "compact"
                  ? "orb:bg-[var(--raised)] orb:text-[var(--text)] orb:font-medium"
                  : "orb:text-[var(--muted)]",
              )}
            >
              <LayoutList className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              aria-label="Табличный вид"
              className={cn(
                "orb:h-7 orb:px-2 orb:rounded-[8px] orb:text-[12px] orb:inline-flex orb:items-center orb:gap-1 orb:transition-colors orb:cursor-pointer",
                viewMode === "table"
                  ? "orb:bg-[var(--raised)] orb:text-[var(--text)] orb:font-medium"
                  : "orb:text-[var(--muted)]",
              )}
            >
              <Table2 className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
            </button>
          </div>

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
        className="orb:overflow-y-auto orb-scrollbar orb:p-3 orb:font-mono orb:text-[12px] orb:leading-[18px] orb:bg-[var(--input)]/40"
      >
        {filtered.length === 0 ? (
          <p className="orb:py-6 orb:text-center orb:text-[var(--muted)] orb:font-sans">Записей не найдено</p>
        ) : viewMode === "table" ? (
          <div className="orb:overflow-x-auto">
            <table className="orb:w-full orb:text-left orb:border-collapse">
              <thead>
                <tr className="orb:border-b orb:border-[var(--divider)] orb:text-[11px] orb:font-sans orb:text-[var(--muted)]">
                  <th className="orb:py-1.5 orb:px-2 orb:font-medium">Время</th>
                  <th className="orb:py-1.5 orb:px-2 orb:font-medium">Уровень</th>
                  <th className="orb:py-1.5 orb:px-2 orb:font-medium">Источник</th>
                  <th className="orb:py-1.5 orb:px-2 orb:font-medium">Сообщение</th>
                </tr>
              </thead>
              <tbody className="orb:divide-y orb:divide-[var(--divider)]/60">
                {filtered.map((entry) => {
                  const selected = entry.id === selectedId;
                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setSelectedId(selected ? null : entry.id)}
                      className={cn(
                        "orb:cursor-pointer orb:transition-colors",
                        selected ? "orb:bg-[var(--accent-soft)]/50" : "orb:hover:bg-[var(--raised)]",
                      )}
                    >
                      <td className="orb:py-1.5 orb:px-2 orb:text-[var(--muted)] tabular-nums orb:whitespace-nowrap orb:align-top">
                        {entry.timestamp}
                      </td>
                      <td className="orb:py-1.5 orb:px-2 orb:whitespace-nowrap orb:align-top">
                        <Badge tone={LEVEL_TONE[entry.level]} className="orb:uppercase orb:text-[10px]">
                          {entry.level}
                        </Badge>
                      </td>
                      <td className="orb:py-1.5 orb:px-2 orb:text-[var(--accent-ink)] orb:whitespace-nowrap orb:align-top">
                        {entry.source ?? "—"}
                      </td>
                      <td
                        className={cn(
                          "orb:py-1.5 orb:px-2 orb:text-[var(--text)] orb:align-top",
                          wrap ? "orb:whitespace-pre-wrap orb:break-words" : "orb:whitespace-nowrap",
                        )}
                      >
                        {entry.message}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="orb:space-y-1">
            {filtered.map((entry) => {
              const selected = entry.id === selectedId;
              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedId(selected ? null : entry.id)}
                  className={cn(
                    "orb:flex orb:items-baseline orb:gap-2.5 orb:px-2 orb:py-1 orb:rounded-[8px] orb:cursor-pointer orb:transition-colors",
                    selected ? "orb:bg-[var(--accent-soft)]/50" : "orb:hover:bg-[var(--raised)]",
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
              );
            })}
          </div>
        )}
      </div>

      {selectedEntry && (
        <div
          aria-label="Детали записи лога"
          className="orb:border-t orb:border-[var(--divider)] orb:bg-[var(--surface)] orb:p-3.5 orb:space-y-2"
        >
          <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
            <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
              <Badge tone={LEVEL_TONE[selectedEntry.level]} className="orb:uppercase orb:text-[10px]">
                {selectedEntry.level}
              </Badge>
              <span className="orb:text-[12px] orb:font-mono orb:text-[var(--muted)] tabular-nums">
                {selectedEntry.timestamp}
              </span>
              {selectedEntry.source && (
                <span className="orb:text-[12px] orb:font-mono orb:text-[var(--accent-ink)] orb:truncate">
                  [{selectedEntry.source}]
                </span>
              )}
              {selectedEntry.requestId && (
                <span className="orb:text-[11px] orb:font-mono orb:text-[var(--muted)] orb:truncate">
                  req:{selectedEntry.requestId}
                </span>
              )}
            </div>
            <div className="orb:flex orb:items-center orb:gap-1 orb:shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(selectedEntry)}
                aria-label="Копировать запись"
                className="orb:h-7 orb:px-2 orb:rounded-[8px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:text-[12px] orb:text-[var(--text)] orb:inline-flex orb:items-center orb:gap-1 orb:cursor-pointer"
              >
                {copiedId === selectedEntry.id ? (
                  <>
                    <Check className="orb:w-3.5 orb:h-3.5 orb:text-[var(--success)]" aria-hidden="true" />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
                    <span>Копировать</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Закрыть детали"
                className="orb:w-7 orb:h-7 orb:rounded-[8px] orb:text-[var(--muted)] orb:hover:bg-[var(--input)] orb:inline-flex orb:items-center orb:justify-center orb:cursor-pointer"
              >
                <X className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="orb:text-[12px] orb:font-mono orb:text-[var(--text)] orb:whitespace-pre-wrap orb:break-words">
            {selectedEntry.message}
          </p>
          {selectedEntry.detail !== undefined && (
            <pre className="orb:p-2.5 orb:rounded-[10px] orb:bg-[var(--input)] orb:text-[11px] orb:font-mono orb:text-[var(--secondary)] orb:overflow-x-auto">
              {typeof selectedEntry.detail === "string"
                ? selectedEntry.detail
                : JSON.stringify(selectedEntry.detail, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
