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
        "orb:grid orb:grid-cols-2 orb:sm:grid-cols-3 orb:gap-2.5 orb:sm:gap-3 orb:rounded-[14px] orb:border orb:border-[var(--divider)] orb:bg-[var(--input)] orb:p-3 orb:sm:p-3.5",
        className,
      )}
    >
      {facts.map((fact) => (
        <div key={fact.id} className="orb:min-w-0">
          <div data-stat-label="true" className="orb:text-[12px] orb:leading-[16px] orb:sm:text-[13px] orb:sm:leading-[18px] orb:text-[var(--secondary)] orb:break-words">
            {fact.label}
          </div>
          <div className="orb:mt-0.5 orb:text-[18px] orb:leading-[24px] orb:sm:text-[22px] orb:sm:leading-[28px] orb:font-semibold orb:text-[var(--heading)] tabular-nums">
            {fact.value}
          </div>
          {fact.hint && (
            <div className="orb:mt-0.5 orb:text-[11px] orb:leading-[16px] orb:sm:text-[12px] orb:text-[var(--muted)] orb:break-words">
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
      <div className="orb:space-y-2 orb:py-2" aria-busy="true">
        <SkeletonBlock className="orb:h-11 orb:w-full orb:rounded-[12px]" />
        <SkeletonBlock className="orb:h-11 orb:w-full orb:rounded-[12px]" />
        <SkeletonBlock className="orb:h-11 orb:w-full orb:rounded-[12px]" />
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
      <div className="orb:hidden orb:md:block orb:overflow-x-auto orb-scrollbar">
        <table className="orb:w-full orb:border-collapse orb:text-left">
          <thead>
            <tr className="orb:border-b orb:border-[var(--divider)]">
              {columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  className={cn(
                    "orb:py-2.5 orb:px-3 orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--secondary)]",
                    col.align === "end" ? "orb:text-right" : "orb:text-left",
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
                className="orb:border-b orb:border-[var(--divider)] orb:last:border-b-0 orb:hover:bg-[var(--input)]/60 orb:transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.id}
                    className={cn(
                      "orb:py-2.5 orb:px-3 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:min-h-[var(--row-h)] orb:align-middle",
                      col.align === "end" ? "orb:text-right tabular-nums" : "orb:text-left",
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

      <div className="orb:md:hidden orb:divide-y orb:divide-[var(--divider)]">
        {rows.map((row) => {
          const id = rowId(row);
          if (renderMobileRow) {
            return (
              <div key={id} className="orb:py-3 orb:first:pt-1 orb:last:pb-1">
                {renderMobileRow(row)}
              </div>
            );
          }
          return (
            <div key={id} className="orb:py-3 orb:first:pt-1 orb:last:pb-1 orb:space-y-1.5">
              {columns.map((col) => (
                <div key={col.id} className="orb:flex orb:items-center orb:justify-between orb:gap-3 orb:text-[13px]">
                  <span className="orb:text-[var(--secondary)]">{col.label}</span>
                  <div className="orb:text-[var(--text)] orb:font-medium tabular-nums">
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
        "orb:flex orb:flex-col orb:sm:flex-row orb:sm:items-center orb:justify-between orb:gap-3 orb:pt-3 orb:border-t orb:border-[var(--divider)]",
        className,
      )}
    >
      <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)] tabular-nums">
        Показано {shownCount} из {total}
      </p>
      {totalPages > 1 && (
        <div className="orb:flex orb:items-center orb:gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={page <= 1}
            aria-label="Предыдущая страница"
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            <ChevronLeft className="orb:w-4 orb:h-4" aria-hidden="true" />
            <span>Назад</span>
          </Button>
          <span className="orb:text-[13px] orb:text-[var(--text)] tabular-nums orb:px-2">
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
            <ChevronRight className="orb:w-4 orb:h-4" aria-hidden="true" />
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
    <Card className={cn("orb:space-y-4", className)}>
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
