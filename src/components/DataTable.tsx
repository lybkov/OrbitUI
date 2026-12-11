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
      <div className={cn("orb:space-y-2", className)}>
        <SkeletonBlock className="orb:h-10 orb:w-full" />
        <SkeletonBlock className="orb:h-12 orb:w-full" />
        <SkeletonBlock className="orb:h-12 orb:w-full" />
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
    <div className={cn("orb:w-full orb:overflow-x-auto orb-scrollbar orb:rounded-[16px] orb:border orb:border-[var(--border)] orb:bg-[var(--raised)]", className)}>
      <table className="orb:w-full orb:border-collapse orb:text-left orb:text-[13px]">
        <thead>
          <tr className="orb:border-b orb:border-[var(--divider)] orb:bg-[var(--input)]/60">
            {selectable && (
              <th className="orb:w-10 orb:px-3 orb:py-2.5">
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
                    "orb:px-3.5 orb:py-2.5 orb:font-medium orb:text-[var(--secondary)] orb:whitespace-nowrap",
                    col.align === "end" && "orb:text-right",
                  )}
                >
                  {col.sortable && col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.id)}
                      className={cn(
                        "orb:inline-flex orb:items-center orb:gap-1 orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer",
                        col.align === "end" && "orb:flex-row-reverse",
                      )}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortDir === "asc" ? (
                          <ArrowUp className="orb:w-3.5 orb:h-3.5 orb:text-[var(--accent-ink)]" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="orb:w-3.5 orb:h-3.5 orb:text-[var(--accent-ink)]" aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown className="orb:w-3.5 orb:h-3.5 orb:opacity-50" aria-hidden="true" />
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
        <tbody className="orb:divide-y orb:divide-[var(--divider)]">
          {sortedRows.map((row) => {
            const id = rowId(row);
            const isSelected = selectedSet.has(id);
            return (
              <tr
                key={id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "orb:transition-colors",
                  isSelected && "orb:bg-[var(--accent-soft)]/35",
                  onRowClick ? "orb:cursor-pointer orb:hover:bg-[var(--input)]/70" : "orb:hover:bg-[var(--input)]/40",
                )}
              >
                {selectable && (
                  <td
                    className="orb:px-3 orb:py-2.5"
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
                      "orb:px-3.5 orb:py-2.5 orb:text-[var(--text)]",
                      col.align === "end" && "orb:text-right",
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
