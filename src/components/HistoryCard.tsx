import { ChevronLeft, ChevronRight } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Card } from "./Card";
import { CardHeader } from "./CardHeader";
import { EmptyState, ErrorState, SkeletonBlock } from "./States";

export interface HistorySummaryFact {
  id: string;
  label: string;
  value: string;
  hint?: string;
}

export interface HistorySummaryProps {
  facts: HistorySummaryFact[];
  className?: string;
}

export function HistorySummary({ facts, className }: HistorySummaryProps) {
  if (facts.length === 0) return null;
  return (
    <div
      className={cn(
        "grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 rounded-[14px] border border-[var(--divider)] bg-[var(--input)] p-3 sm:p-3.5",
        className,
      )}
    >
      {facts.map((fact) => (
        <div key={fact.id} className="min-w-0">
          <div data-stat-label="true" className="text-[12px] leading-[16px] sm:text-[13px] sm:leading-[18px] text-[var(--secondary)] break-words">
            {fact.label}
          </div>
          <div className="mt-0.5 text-[18px] leading-[24px] sm:text-[22px] sm:leading-[28px] font-semibold text-[var(--heading)] tabular-nums">
            {fact.value}
          </div>
          {fact.hint && (
            <div className="mt-0.5 text-[11px] leading-[16px] sm:text-[12px] text-[var(--muted)] break-words">
              {fact.hint}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export interface HistoryColumn<T> {
  id: string;
  label: string;
  align?: "start" | "end";
  render: (row: T) => ReactNode;
  mobilePriority?: number;
}

export interface HistoryTableProps<T> {
  rows: T[];
  rowId: (row: T) => string;
  columns: HistoryColumn<T>[];
  state: "ready" | "loading" | "empty" | "error";
  emptyTitle?: string;
  emptyDescription?: string;
  errorTitle?: string;
  onRetry?: () => void;
  renderMobileRow?: (row: T) => ReactNode;
}

export function HistoryTable<T>({
  rows,
  rowId,
  columns,
  state,
  emptyTitle = "Нет записей за выбранный период",
  emptyDescription = "Попробуйте выбрать другой диапазон дат.",
  errorTitle = "Не удалось загрузить историю",
  onRetry,
  renderMobileRow,
}: HistoryTableProps<T>) {
  if (state === "loading") {
    return (
      <div className="space-y-2 py-2" aria-busy="true">
        <SkeletonBlock className="h-11 w-full rounded-[12px]" />
        <SkeletonBlock className="h-11 w-full rounded-[12px]" />
        <SkeletonBlock className="h-11 w-full rounded-[12px]" />
      </div>
    );
  }

  if (state === "error") {
    return <ErrorState message={errorTitle} onRetry={onRetry} />;
  }

  if (state === "empty" || rows.length === 0) {
    return <EmptyState variant="list" title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--divider)]">
              {columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  className={cn(
                    "py-2.5 px-3 text-[12px] leading-[16px] font-medium text-[var(--secondary)]",
                    col.align === "end" ? "text-right" : "text-left",
                  )}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowId(row)}
                className="border-b border-[var(--divider)] last:border-b-0 hover:bg-[var(--input)]/60 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.id}
                    className={cn(
                      "py-2.5 px-3 text-[14px] leading-[20px] text-[var(--text)] min-h-[var(--row-h)] align-middle",
                      col.align === "end" ? "text-right tabular-nums" : "text-left",
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-[var(--divider)]">
        {rows.map((row) => {
          const id = rowId(row);
          if (renderMobileRow) {
            return (
              <div key={id} className="py-3 first:pt-1 last:pb-1">
                {renderMobileRow(row)}
              </div>
            );
          }
          return (
            <div key={id} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
              {columns.map((col) => (
                <div key={col.id} className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-[var(--secondary)]">{col.label}</span>
                  <div className="text-[var(--text)] font-medium tabular-nums">
                    {col.render(row)}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  shownCount: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  shownCount,
  onPageChange,
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(pageSize, 1)));
  if (total === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--divider)]",
        className,
      )}
    >
      <p className="text-[13px] leading-[18px] text-[var(--secondary)] tabular-nums">
        Показано {shownCount} из {total}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={page <= 1}
            aria-label="Предыдущая страница"
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Назад</span>
          </Button>
          <span className="text-[13px] text-[var(--text)] tabular-nums px-2">
            {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            disabled={page >= totalPages}
            aria-label="Следующая страница"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          >
            <span>Вперёд</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}

export interface HistoryCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  toolbar?: ReactNode;
  summary?: HistorySummaryFact[];
  children: ReactNode;
  pagination?: ReactNode;
  className?: string;
}

export function HistoryCard({
  title,
  description,
  icon,
  toolbar,
  summary,
  children,
  pagination,
  className,
}: HistoryCardProps) {
  return (
    <Card className={cn("space-y-4", className)}>
      <CardHeader
        title={title}
        description={description}
        icon={icon}
        end={toolbar}
        headingLevel={2}
      />
      {summary && summary.length > 0 && <HistorySummary facts={summary} />}
      {children}
      {pagination}
    </Card>
  );
}
