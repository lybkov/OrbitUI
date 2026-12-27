import { ReactNode } from "react";
import { LayoutGrid, List } from "lucide-react";
import { SegmentedControl } from "./SegmentedControl";
import { BadgeTone } from "./Badge";
import { EmptyState, ErrorState } from "./States";
import { PageSkeleton } from "./PageSkeleton";
import { ResourceCard, ResourceCardProps } from "./ResourceCard";
import { ProgressBar } from "./ProgressCell";

export type ResourceViewMode = "grid" | "list";
export function ViewModeSwitcher({
  value,
  onChange,
  iconOnly = false,
  labels = { grid: "Сетка", list: "Список", title: "Представление" },
}: {
  value: ResourceViewMode;
  onChange: (value: ResourceViewMode) => void;
  iconOnly?: boolean;
  labels?: { grid: string; list: string; title: string };
}) {
  return (
    <SegmentedControl
      aria-label={labels.title}
      value={value}
      onChange={onChange}
      iconOnly={iconOnly}
      options={[
        { id: "grid", label: labels.grid, tooltip: labels.grid, icon: <LayoutGrid size={16} /> },
        { id: "list", label: labels.list, tooltip: labels.list, icon: <List size={16} /> },
      ]}
    />
  );
}
export function ResourceListItem(props: ResourceCardProps) {
  return <ResourceCard {...props} presentation="list" />;
}
export function ResourceCollection<T>({ items, itemKey, renderItem, view = "grid", loading, error, onRetry,
  filtered, emptyTitle = "Нет ресурсов", noResultsTitle = "Ничего не найдено" }: {
  items: readonly T[]; itemKey: (item: T) => string; renderItem: (item: T, view: ResourceViewMode) => ReactNode;
  view?: ResourceViewMode; loading?: boolean; error?: string; onRetry?: () => void;
  filtered?: boolean; emptyTitle?: string; noResultsTitle?: string;
}) {
  if (!items.length && loading) return <PageSkeleton variant={view === "grid" ? "cards" : "list"} />;
  if (error && !items.length) return <ErrorState message={error} onRetry={onRetry} />;
  if (!items.length) return <EmptyState description="" title={filtered ? noResultsTitle : emptyTitle} />;
  return <div aria-busy={loading} className={view === "grid"
    ? "orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:xl:grid-cols-3 orb:gap-4 orb:items-stretch"
    : "orb:flex orb:flex-col orb:gap-2"}>
    {items.map(item => <div className={view === "grid" ? "orb:min-w-0 orb:flex orb:flex-col orb:h-full" : "orb:min-w-0"} key={itemKey(item)}>{renderItem(item, view)}</div>)}
  </div>;
}
export interface ResourceSummaryItem { id: string; label: string; value: number; tone?: BadgeTone; active?: boolean; onSelect?: () => void }
export function ResourceSummary({ items, label = "Сводка" }: { items: readonly ResourceSummaryItem[]; label?: string }) {
  return <div role="group" aria-label={label} className={items.length === 5 ? "orb-diagnostic-summary" : "orb:grid orb:grid-cols-2 orb:md:grid-cols-4 orb:gap-3"}>{items.map(item => {
    const content = <><span className="orb:text-2xl orb:font-semibold">{item.value}</span><span className="orb:text-xs">{item.label}</span></>;
    const color = item.active ? "orb:text-[var(--accent-ink)]" : item.tone === "success" ? "orb:text-[var(--success)]" : item.tone === "warning" ? "orb:text-[var(--warning)]" : item.tone === "danger" ? "orb:text-[var(--danger)]" : "orb:text-[var(--secondary)]";
    const cls = `orb:flex orb:flex-col orb:items-start orb:gap-1 orb:p-4 orb:rounded-[var(--r-lg)] orb:border orb:border-[var(--border)] ${color} ${item.active ? "orb:bg-[var(--accent-soft)]" : "orb:bg-[var(--raised)]"}`;
    return item.onSelect ? <button type="button" key={item.id} aria-pressed={!!item.active} onClick={item.onSelect} className={`${cls} orb:cursor-pointer orb:hover:bg-[var(--input)] orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]`}>{content}</button> : <div key={item.id} className={cls}>{content}</div>;
  })}</div>;
}
export interface OperationProgressProps {
  title: string; stage?: string; percent?: number | null; duration?: string;
  status: "waiting" | "running" | "completed" | "error" | "cancelled";
  reserveProgress?: boolean;
  detail?: ReactNode; labels?: Partial<Record<OperationProgressProps["status"], string>>;
}
export function OperationProgress({ title, stage, percent, duration, status, reserveProgress, detail, labels }: OperationProgressProps) {
  const names = { waiting: "Ожидание", running: "Выполняется", completed: "Завершено", error: "Ошибка", cancelled: "Отменено", ...labels };
  const known = typeof percent === "number" && Number.isFinite(percent);
  const statusText = names[status];
  const cleanStage = stage && stage !== statusText ? stage : undefined;
  const cleanDuration = duration && duration !== statusText
    ? duration.replace(new RegExp(`^${statusText}\\s*·\\s*`), "")
    : undefined;
  const showProgress = status === "running" || known;
  return <section aria-label={title} className="orb:space-y-2">
    <div className="orb:flex orb:flex-wrap orb:justify-between orb:gap-2 orb:text-sm"><span>{title}</span><span>{statusText}{cleanDuration ? ` · ${cleanDuration}` : ""}</span></div>
    {cleanStage && <p className="orb:text-xs orb:text-[var(--secondary)] orb:truncate">{cleanStage}</p>}
    {(showProgress || reserveProgress) && (
      <div className="orb:min-h-[6px] orb:flex orb:items-center">
        {showProgress && <ProgressBar label={title} percent={known ? percent! : null} indeterminate={!known && status === "running"} tone={status === "error" ? "danger" : "accent"} />}
      </div>
    )}
    {known && <p className="orb:text-xs">{Math.round(Math.max(0, Math.min(100, percent!)))}%</p>}
    {detail}
  </section>;
}
export function VersionComparison({ installed, available, updateAvailable, labels = { installed: "Установленная версия", available: "Доступная версия", unknown: "Неизвестна", current: "Нет обновлений" } }: {
  installed?: string | null; available?: string | null; updateAvailable?: boolean;
  labels?: { installed: string; available: string; unknown: string; current: string };
}) {
  return <dl className="orb:grid orb:grid-cols-2 orb:gap-3 orb:text-xs orb:min-w-0">
    <div className="orb:min-w-0"><dt className="orb:text-[var(--muted)]">{labels.installed}</dt><dd className="orb:truncate" title={installed ?? undefined}>{installed || labels.unknown}</dd></div>
    {(available || updateAvailable === false) && <div className="orb:min-w-0"><dt className="orb:text-[var(--muted)]">{labels.available}</dt><dd className="orb:truncate" title={available ?? undefined}>{available || labels.current}</dd></div>}
  </dl>;
}
