import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { ReactNode, useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Checkbox } from "./Checkbox";
import { EmptyState, SkeletonBlock } from "./States";

export interface DataTableColumn<T> {
  id: string;
  label: string;
  align?: "start" | "end";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  rowId: (row: T) => string;
  columns: DataTableColumn<T>[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T>({
  rows,
  rowId,
  columns,
  loading = false,
  emptyTitle = "Нет данных",
  emptyDescription = "Записи отсутствуют.",
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  className,
}: DataTableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sortedRows = useMemo(() => {
    if (!sortCol) return rows;
    const col = columns.find((c) => c.id === sortCol);
    if (!col?.sortValue) return rows;
    const getter = col.sortValue;
    return [...rows].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [rows, columns, sortCol, sortDir]);

  const toggleSort = (colId: string) => {
    if (sortCol === colId) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(colId);
      setSortDir("asc");
    }
  };

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allSelected = rows.length > 0 && rows.every((r) => selectedSet.has(rowId(r)));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    onSelectionChange(allSelected ? [] : rows.map(rowId));
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      selectedSet.has(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id],
    );
  };

  if (loading) {
    return (
      <div className={cn("space-y-2", className)}>
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={className}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div className={cn("w-full overflow-x-auto orb-scrollbar rounded-[16px] border border-[var(--border)] bg-[var(--raised)]", className)}>
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[var(--divider)] bg-[var(--input)]/60">
            {selectable && (
              <th className="w-10 px-3 py-2.5">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleAll}
                  aria-label="Выбрать все строки"
                />
              </th>
            )}
            {columns.map((col) => {
              const isSorted = sortCol === col.id;
              return (
                <th
                  key={col.id}
                  className={cn(
                    "px-3.5 py-2.5 font-medium text-[var(--secondary)] whitespace-nowrap",
                    col.align === "end" && "text-right",
                  )}
                >
                  {col.sortable && col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.id)}
                      className={cn(
                        "inline-flex items-center gap-1 hover:text-[var(--text)] transition-colors cursor-pointer",
                        col.align === "end" && "flex-row-reverse",
                      )}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortDir === "asc" ? (
                          <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-50" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--divider)]">
          {sortedRows.map((row) => {
            const id = rowId(row);
            const isSelected = selectedSet.has(id);
            return (
              <tr
                key={id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "transition-colors",
                  isSelected && "bg-[var(--accent-soft)]/35",
                  onRowClick ? "cursor-pointer hover:bg-[var(--input)]/70" : "hover:bg-[var(--input)]/40",
                )}
              >
                {selectable && (
                  <td
                    className="px-3 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleRow(id)}
                      aria-label={`Выбрать строку ${id}`}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.id}
                    className={cn(
                      "px-3.5 py-2.5 text-[var(--text)]",
                      col.align === "end" && "text-right",
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
