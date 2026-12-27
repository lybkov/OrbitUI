import { ReactNode, useEffect, useRef, useState } from "react";
import { Download, LucideIcon } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { useIsMobileViewport } from "./Modal";
import { EmptyState } from "./States";
import { PageLoader } from "./FluidLoader";
import { Input } from "./Input";
import { cn } from "../lib/cn";
import { PageHeading } from "./PageHeading";
import { ResourceSummary } from "./ResourceCollection";
import { formatDateTime } from "../lib/metrics";

export type DiagnosticStatus = "healthy" | "warning" | "error" | "unknown" | "disabled";
export interface DiagnosticHistoryEntry { at: string; status: DiagnosticStatus; message: string }
export interface DiagnosticDisplayField { key: string; label: string; value?: ReactNode; children?: readonly DiagnosticDisplayField[] }
export interface DiagnosticRecord {
  id: string; name: string; icon?: LucideIcon; status: DiagnosticStatus; message: string;
  code?: string | null; details?: Record<string, unknown>; fields?: readonly DiagnosticDisplayField[];
  checked_at?: string | null; last_success?: string | null; response_ms?: number | null;
  first_occurrence?: string | null; last_occurrence?: string | null; occurrences?: number;
  history?: DiagnosticHistoryEntry[]; checking?: boolean; onCheck?: () => void;
}
export interface DiagnosticLabels {
  empty?: string;
  states?: Partial<Record<DiagnosticStatus, string>>;
  title: string; description: string; checkAll: string; check: string; export: string; copy: string;
  details: string; history: string; checked: string; lastSuccess: string; response: string; code: string;
  occurrences: string; firstOccurrence: string; lastOccurrence: string;
  healthy: string; warning: string; error: string; unknown: string;
  disabled?: string;
}
export const diagnosticLabels: DiagnosticLabels = {
  states: { healthy: "Работает", warning: "Предупреждение", error: "Ошибка", unknown: "Неизвестно", disabled: "Отключён" },
  title: "Диагностика", description: "Состояние компонентов приложения", checkAll: "Проверить все",
  check: "Повторить проверку", export: "Экспорт диагностики", copy: "Копировать", details: "Технические подробности",
  history: "История", checked: "Последняя проверка", lastSuccess: "Последний успех", response: "Время ответа, мс",
  code: "Технический код", occurrences: "Повторений", firstOccurrence: "Первое возникновение", lastOccurrence: "Последнее возникновение",
  healthy: "Работают", warning: "Предупреждения", error: "Ошибки", unknown: "Неизвестно", disabled: "Отключены",
};
const tone = { healthy: "success", warning: "warning", error: "danger", unknown: "neutral", disabled: "neutral" } as const;
const statusLabel = (labels: DiagnosticLabels, status: DiagnosticStatus, kind: "state" | "summary" = "state") =>
  (kind === "state" ? labels.states?.[status] : undefined) ?? labels[status] ?? (kind === "state" ? diagnosticLabels.states?.[status] : undefined) ?? diagnosticLabels[status] ?? "Отключён";
export function StatusIndicator({ status, label }: { status: DiagnosticStatus; label: string }) {
  return <Badge tone={tone[status]} className={status === "disabled" ? "orb:border orb:border-dashed orb:border-[var(--border)] orb:bg-transparent orb:text-[var(--muted)]" : undefined}>{label}</Badge>;
}
export function DiagnosticSummary({ items, labels = diagnosticLabels, filter, onSelect }: { items: readonly DiagnosticRecord[]; labels?: DiagnosticLabels; filter?: DiagnosticStatus | null; onSelect?: (status: DiagnosticStatus | null) => void }) {
  return <ResourceSummary items={(["healthy", "warning", "error", "unknown", "disabled"] as const).map(status => ({
    id: status, label: statusLabel(labels, status, "summary"), value: items.filter(item => item.status === status).length,
    tone: tone[status], active: filter === status, onSelect: onSelect ? () => onSelect(filter === status ? null : status) : undefined,
  }))} />;
}
export function DiagnosticHistory({ entries, label = diagnosticLabels.history, locale = "ru-RU", timeZone }: { entries: readonly DiagnosticHistoryEntry[]; label?: string; locale?: string; timeZone?: string }) {
  if (!entries.length) return null;
  return <section className="orb:space-y-3"><h3 className="orb:text-sm orb:font-semibold">{label}</h3><ol className="orb:max-h-64 orb:overflow-y-auto orb-scrollbar orb:space-y-3 orb:text-xs">{entries.map((entry, index) =>
    <li key={`${entry.at}-${index}`} className="orb:flex orb:gap-3"><span aria-hidden="true" className={`orb:mt-1 orb:size-2 orb:rounded-full orb:shrink-0 ${statusDot[entry.status]}`} /><div><p>{entry.message}</p><time dateTime={entry.at} className="orb:text-[var(--muted)]">{formatDateTime(entry.at, locale, timeZone)}</time></div></li>)}</ol></section>;
}
const statusDot = { healthy: "orb:bg-[var(--success)]", warning: "orb:bg-[var(--warning)]", error: "orb:bg-[var(--danger)]", unknown: "orb:bg-[var(--muted)]", disabled: "orb:border orb:border-[var(--muted)] orb:bg-transparent" };
export function DiagnosticDetails({ item, labels = diagnosticLabels, locale = "ru-RU", timeZone, onCopy }: { item: DiagnosticRecord; labels?: DiagnosticLabels; locale?: string; timeZone?: string; onCopy?: () => void }) {
  const date = (value?: string | null) => value ? formatDateTime(value, locale, timeZone) : "—";
  const Icon = item.icon;
  return <section aria-label={item.name} className="orb-card orb:min-w-0 orb:space-y-5">
    <div className="orb:flex orb:flex-wrap orb:items-start orb:justify-between orb:gap-3"><h2 className="orb:flex orb:items-center orb:gap-2 orb:text-lg orb:font-semibold">{Icon && <Icon size={20} aria-hidden="true" />}{item.name}</h2>
    {item.onCheck && <Button variant="secondary" loading={item.checking} disabled={item.checking} onClick={item.onCheck}>{labels.check}</Button>}</div>
    <StatusIndicator status={item.status} label={statusLabel(labels, item.status, "state")} /><p className="orb:text-sm orb:text-[var(--secondary)]">{item.message}</p>
    <dl className="orb:grid orb:grid-cols-2 orb:lg:grid-cols-3 orb:gap-4 orb:text-xs">
      {[[labels.checked, item.checked_at ? date(item.checked_at) : null], [labels.lastSuccess, item.last_success ? date(item.last_success) : null],
        [labels.response, item.response_ms], [labels.occurrences, item.occurrences],
        [labels.firstOccurrence, item.first_occurrence ? date(item.first_occurrence) : null], [labels.lastOccurrence, item.last_occurrence ? date(item.last_occurrence) : null]].filter(([, value]) => value != null).map(([key, value]) =>
        <div key={String(key)} className="orb:min-w-0"><dt className="orb:text-[var(--muted)]">{key}</dt><dd className="orb:mt-1 orb:break-words">{String(value)}</dd></div>)}
    </dl>
    {!!item.fields?.length && <DiagnosticFields fields={item.fields} />}
    {(item.code || Object.keys(item.details || {}).length > 0) && <details className="orb:text-xs"><summary className="orb:cursor-pointer orb:py-2">{labels.details}</summary>
      {item.code && <p>{labels.code}: {item.code}</p>}<pre className="orb:whitespace-pre-wrap orb:break-words orb:max-w-full">{JSON.stringify(item.details, null, 2)}</pre>
    </details>}
    {!!item.history?.length && <DiagnosticHistory entries={item.history} locale={locale} timeZone={timeZone} label={labels.history} />}
    {onCopy && <Button variant="secondary" onClick={onCopy}>{labels.copy}</Button>}
  </section>;
}
export function DiagnosticFields({ fields }: { fields: readonly DiagnosticDisplayField[] }) {
  return <dl className="orb:space-y-3 orb:text-sm">{fields.map(field => <div key={field.key} className="orb:min-w-0"><dt className="orb:text-[var(--muted)]">{field.label}</dt><dd className="orb:break-words">{field.children ? <DiagnosticFields fields={field.children} /> : field.value}</dd></div>)}</dl>;
}
export function DiagnosticItem({ item, labels = diagnosticLabels, selected = false, onSelect, locale, onCopy }: { item: DiagnosticRecord; labels?: DiagnosticLabels; locale?: string; onCopy?: () => void; selected?: boolean; onSelect?: () => void }) {
  const Icon = item.icon;
  if (!onSelect) return <DiagnosticDetails item={item} labels={labels} locale={locale} onCopy={onCopy} />;
  return <button type="button" aria-pressed={selected} onClick={onSelect} className={cn("orb:w-full orb:min-h-12 orb:flex orb:items-center orb:gap-3 orb:px-3 orb:py-3 orb:rounded-[var(--r-md)] orb:text-left orb:text-sm orb:cursor-pointer orb:transition-colors orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]", selected ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]" : "orb:hover:bg-[var(--input)]")}>
    {Icon && <Icon size={18} aria-hidden="true" className="orb:shrink-0" />}<span className="orb:flex-1 orb:min-w-0 orb:break-words">{item.name}</span><span title={statusLabel(labels, item.status, "summary")} aria-label={statusLabel(labels, item.status, "state")} className={cn("orb:size-2 orb:rounded-full orb:shrink-0", statusDot[item.status])} />
  </button>;
}
const priority = { error: 0, warning: 1, unknown: 2, healthy: 3, disabled: 4 };
export function DiagnosticsPage({ items, labels = diagnosticLabels, locale = "ru-RU", checking, onCheckAll, onExport, onCopy, heading = true, children, summary, timeZone, navigation, hideComponents = false, exporting = false, onFilterChange, initialSelectedId, selectedId, onSelectionChange, onBack, backLabel = "Назад", loading = false }: {
  items: readonly DiagnosticRecord[]; labels?: DiagnosticLabels; locale?: string; timeZone?: string; summary?: ReactNode; navigation?: ReactNode; hideComponents?: boolean; exporting?: boolean; onFilterChange?: (status: DiagnosticStatus | null) => void; checking?: boolean;
  onCheckAll?: () => void; onExport?: () => void; onCopy?: (item: DiagnosticRecord) => void; heading?: boolean; children?: ReactNode;
  initialSelectedId?: string; selectedId?: string | null; onSelectionChange?: (id: string) => void; onBack?: () => void; backLabel?: string; loading?: boolean;
}) {
  const mobile = useIsMobileViewport();
  const [selection, setSelection] = useState(initialSelectedId);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DiagnosticStatus | null>(null);
  const [sheetOpen, setSheetOpen] = useState(Boolean(initialSelectedId || selectedId));
  const automaticSelection = useRef<string | null>(null);
  const previousSelectedId = useRef(selectedId);
  const externalSelectionChanged = selectedId !== undefined && selectedId !== previousSelectedId.current;
  const revealSelection = externalSelectionChanged && !!items.find(item => item.id === selectedId && filter && item.status !== filter);
  const visible = items.filter(item => (revealSelection || !filter || item.status === filter) && item.name.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)));
  useEffect(() => {
    if (revealSelection) setFilter(null);
    if (externalSelectionChanged && selectedId && automaticSelection.current !== selectedId && mobile) setSheetOpen(true);
    if (externalSelectionChanged) automaticSelection.current = null;
    previousSelectedId.current = selectedId;
  }, [selectedId, externalSelectionChanged, revealSelection, mobile]);
  const currentId = selectedId === undefined ? selection : selectedId;
  const selected = visible.find(item => item.id === currentId) ?? [...visible].sort((a, b) => priority[a.status] - priority[b.status])[0];
  const nextSelectedId = selected?.id;
  // Retain the first meaningful selection, including across severity changes on SSE.
  useEffect(() => {
    if (nextSelectedId && nextSelectedId !== currentId) {
      if (selectedId === undefined) setSelection(nextSelectedId);
      automaticSelection.current = nextSelectedId;
      onSelectionChange?.(nextSelectedId);
    }
  }, [nextSelectedId, currentId, selectedId, onSelectionChange]);
  const choose = (id: string) => { if (selectedId === undefined) setSelection(id); onSelectionChange?.(id); if (mobile) setSheetOpen(true); };
  const details = selected && <DiagnosticDetails item={selected} labels={labels} locale={locale} timeZone={timeZone} onCopy={onCopy ? () => onCopy(selected) : undefined} />;
  const actions = <>{onExport && <Button variant="ghost" disabled={exporting} loading={exporting} title={labels.export} aria-label={labels.export} onClick={onExport}><Download size={18} aria-hidden="true" /></Button>}{onCheckAll && <Button loading={checking} disabled={checking} onClick={onCheckAll}>{labels.checkAll}</Button>}</>;
  return <div className="orb:w-full orb:min-w-0 orb:space-y-5" aria-busy={checking || loading}>
    {heading ? <PageHeading title={labels.title} description={labels.description} onBack={onBack} backLabel={backLabel} actions={actions} /> : <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-3"><div className="orb:min-w-0 orb:text-sm">{summary}</div><div className="orb:flex orb:flex-wrap orb:gap-2">{actions}</div></div>}
    <DiagnosticSummary items={items} labels={labels} filter={filter} onSelect={status => { setFilter(status); onFilterChange?.(status); }} />
    {navigation}
    {!hideComponents && <>{filter && <Button variant="ghost" onClick={() => setFilter(null)}>Все компоненты</Button>}
    <Input aria-label="Поиск компонентов" placeholder="Поиск компонентов" value={query} onChange={event => setQuery(event.target.value)} />
    {loading && !items.length ? <PageLoader /> : <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-[minmax(200px,0.32fr)_minmax(0,0.68fr)] orb:gap-5 orb:items-start">
      {(!mobile || !sheetOpen) && <div role="group" aria-label={labels.title} className="orb-card orb:min-w-0 orb:max-h-[65vh] orb:overflow-y-auto orb-scrollbar orb:space-y-1">{visible.length ? visible.map(item => <DiagnosticItem key={item.id} item={item} labels={labels} selected={selected?.id === item.id} onSelect={() => choose(item.id)} />) : <EmptyState title={labels.empty ?? "Нет компонентов"} description="" />}</div>}
      {!mobile && (details || <EmptyState title={labels.empty ?? "Нет компонентов"} description="" />)}
    </div>}
    {mobile && sheetOpen && selected && <div className="orb:min-w-0"><Button variant="ghost" onClick={() => setSheetOpen(false)}>К списку компонентов</Button>{details}</div>}
    </>}
    {children}
  </div>;
}
