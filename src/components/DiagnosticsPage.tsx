import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { PageHeading } from "./PageHeading";
import { PageContainer } from "./PageContainer";
import { ResourceSummary } from "./ResourceCollection";
import { formatDateTime } from "../lib/metrics";

export type DiagnosticStatus = "healthy" | "warning" | "error" | "unknown";
export interface DiagnosticHistoryEntry { at: string; status: DiagnosticStatus; message: string }
export interface DiagnosticRecord {
  id: string; name: string; icon?: LucideIcon; status: DiagnosticStatus; message: string;
  code?: string | null; details?: Record<string, string | number | boolean | null>;
  checked_at?: string | null; last_success?: string | null; response_ms?: number | null;
  first_occurrence?: string | null; last_occurrence?: string | null; occurrences?: number;
  history?: DiagnosticHistoryEntry[]; checking?: boolean; onCheck?: () => void;
}
export interface DiagnosticLabels {
  title: string; description: string; checkAll: string; check: string; export: string; copy: string;
  details: string; history: string; checked: string; lastSuccess: string; response: string; code: string;
  occurrences: string; firstOccurrence: string; lastOccurrence: string;
  healthy: string; warning: string; error: string; unknown: string;
}
export const diagnosticLabels: DiagnosticLabels = {
  title: "Диагностика", description: "Состояние компонентов приложения", checkAll: "Проверить все",
  check: "Повторить проверку", export: "Экспорт диагностики", copy: "Копировать", details: "Технические подробности",
  history: "История", checked: "Последняя проверка", lastSuccess: "Последний успех", response: "Время ответа, мс",
  code: "Технический код", occurrences: "Повторений", firstOccurrence: "Первое возникновение", lastOccurrence: "Последнее возникновение",
  healthy: "Работают", warning: "Предупреждения", error: "Ошибки", unknown: "Неизвестно",
};
const tone = { healthy: "success", warning: "warning", error: "danger", unknown: "neutral" } as const;
export function StatusIndicator({ status, label }: { status: DiagnosticStatus; label: string }) {
  return <Badge tone={tone[status]}>{label}</Badge>;
}
export function DiagnosticSummary({ items, labels = diagnosticLabels }: { items: readonly DiagnosticRecord[]; labels?: DiagnosticLabels }) {
  return <ResourceSummary items={(["healthy", "warning", "error", "unknown"] as const).map(status => ({
    id: status, label: labels[status], value: items.filter(item => item.status === status).length,
  }))} />;
}
export function DiagnosticHistory({ entries, label = diagnosticLabels.history, locale = "ru-RU" }: { entries: readonly DiagnosticHistoryEntry[]; label?: string; locale?: string }) {
  return <details><summary>{label}</summary><ol className="orb:space-y-2 orb:text-xs">{entries.map((entry, index) =>
    <li key={`${entry.at}-${index}`}><time>{formatDateTime(entry.at, locale)}</time> · {entry.message}</li>)}</ol></details>;
}
export function DiagnosticDetails({ item, labels = diagnosticLabels, locale = "ru-RU", onCopy }: { item: DiagnosticRecord; labels?: DiagnosticLabels; locale?: string; onCopy?: () => void }) {
  const date = (value?: string | null) => value ? formatDateTime(value, locale) : "—";
  return <details><summary>{labels.details}</summary><dl className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-3 orb:py-3 orb:text-xs">
    {[[labels.checked, date(item.checked_at)], [labels.lastSuccess, date(item.last_success)],
      [labels.response, item.response_ms ?? "—"], [labels.code, item.code || "—"],
      [labels.occurrences, item.occurrences ?? 0], [labels.firstOccurrence, date(item.first_occurrence)],
      [labels.lastOccurrence, date(item.last_occurrence)], ...Object.entries(item.details || {})].map(([key, value]) =>
      <div key={String(key)} className="orb:min-w-0"><dt className="orb:text-[var(--muted)]">{key}</dt><dd className="orb:break-words">{String(value ?? "—")}</dd></div>)}
  </dl>{onCopy && <Button variant="secondary" onClick={onCopy}>{labels.copy}</Button>}
  {!!item.history?.length && <DiagnosticHistory entries={item.history} locale={locale} label={labels.history} />}</details>;
}
export function DiagnosticItem({ item, labels = diagnosticLabels, locale, onCopy }: { item: DiagnosticRecord; labels?: DiagnosticLabels; locale?: string; onCopy?: () => void }) {
  const Icon = item.icon;
  return <Card><div className="orb:flex orb:items-center orb:justify-between orb:gap-3"><h3 className="orb:font-semibold orb:flex orb:items-center orb:gap-2">{Icon && <Icon size={18} />}{item.name}</h3><StatusIndicator status={item.status} label={labels[item.status]} /></div>
    <p className="orb:py-2 orb:text-sm">{item.message}</p><DiagnosticDetails item={item} labels={labels} locale={locale} onCopy={onCopy} />
    {item.onCheck && <Button variant="secondary" loading={item.checking} disabled={item.checking} onClick={item.onCheck}>{labels.check}</Button>}
  </Card>;
}
export function DiagnosticsPage({ items, labels = diagnosticLabels, locale = "ru-RU", checking, onCheckAll, onExport, onCopy, heading = true, children }: {
  items: readonly DiagnosticRecord[]; labels?: DiagnosticLabels; locale?: string; checking?: boolean;
  onCheckAll?: () => void; onExport?: () => void; onCopy?: (item: DiagnosticRecord) => void; heading?: boolean; children?: ReactNode;
}) {
  return <PageContainer>{heading && <PageHeading title={labels.title} description={labels.description} />}
    <DiagnosticSummary items={items} labels={labels} /><div className="orb:flex orb:flex-wrap orb:gap-2">
      {onCheckAll && <Button loading={checking} disabled={checking} onClick={onCheckAll}>{labels.checkAll}</Button>}
      {onExport && <Button variant="secondary" onClick={onExport}>{labels.export}</Button>}</div>
    {items.map(item => <DiagnosticItem key={item.id} item={item} labels={labels} locale={locale} onCopy={onCopy ? () => onCopy(item) : undefined} />)}{children}
  </PageContainer>;
}
