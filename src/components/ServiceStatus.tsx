import { useState } from "react";
import { Popover } from "./Popover";
import { BottomSheet, useIsMobileViewport } from "./Modal";
import { Button } from "./Button";
import { DiagnosticRecord, StatusIndicator } from "./DiagnosticsPage";
import { cn } from "../lib/cn";

export type ServiceState =
  | "healthy"
  | "syncing"
  | "degraded"
  | "error"
  | "offline"
  | "paused"
  | "stale"
  | "unknown";

export interface ServiceStatusProps {
  state: ServiceState;
  serviceName?: string;
  detail?: string;
  pendingCount?: number;
  problems?: readonly DiagnosticRecord[];
  onDiagnostics?: (componentId?: string) => void;
  labels?: { title: string; diagnostics: string; normal: string; problems: string; unknown?: string };
}

const STATE_META: Record<
  ServiceState,
  {
    colorClass: string;
    dotClass: string;
    haloClass: string;
    outerClass: string;
    shortLabel: string;
    label: string;
    animateHalo?: boolean;
  }
> = {
  healthy: {
    colorClass: "orb:text-[var(--success)]",
    dotClass: "orb:bg-[var(--success)]",
    haloClass: "orb:bg-[var(--success)]/20",
    outerClass: "orb:bg-[var(--success)]/10",
    shortLabel: "Онлайн",
    label: "Сервис работает штатно",
    animateHalo: true,
  },
  syncing: {
    colorClass: "orb:text-[var(--accent-ink)]",
    dotClass: "orb:bg-[var(--accent)]",
    haloClass: "orb:bg-[var(--accent)]/20",
    outerClass: "orb:bg-[var(--accent)]/10",
    shortLabel: "Синхронизация",
    label: "Синхронизация выполняется",
    animateHalo: true,
  },
  degraded: {
    colorClass: "orb:text-[var(--warning)]",
    dotClass: "orb:bg-[var(--warning)]",
    haloClass: "orb:bg-[var(--warning)]/20",
    outerClass: "orb:bg-[var(--warning)]/10",
    shortLabel: "Нестабильно",
    label: "Работа с ограничениями",
  },
  error: {
    colorClass: "orb:text-[var(--danger)]",
    dotClass: "orb:bg-[var(--danger)]",
    haloClass: "orb:bg-[var(--danger)]/20",
    outerClass: "orb:bg-[var(--danger)]/10",
    shortLabel: "Недоступен",
    label: "Ошибка сервиса",
  },
  offline: {
    colorClass: "orb:text-[var(--danger)]",
    dotClass: "orb:bg-[var(--danger)]",
    haloClass: "orb:bg-[var(--danger)]/20",
    outerClass: "orb:bg-[var(--danger)]/10",
    shortLabel: "Недоступен",
    label: "Сервис недоступен",
  },
  paused: {
    colorClass: "orb:text-[var(--muted)]",
    dotClass: "orb:bg-[var(--muted)]",
    haloClass: "orb:bg-[var(--muted)]/20",
    outerClass: "orb:bg-[var(--muted)]/10",
    shortLabel: "Пауза",
    label: "Синхронизация приостановлена",
  },
  stale: {
    colorClass: "orb:text-[var(--muted)]",
    dotClass: "orb:bg-[var(--muted)]",
    haloClass: "orb:bg-[var(--muted)]/20",
    outerClass: "orb:bg-[var(--muted)]/10",
    shortLabel: "Устарело",
    label: "Данные устарели",
  },
  unknown: {
    colorClass: "orb:text-[var(--muted)]",
    dotClass: "orb:bg-[var(--muted)]",
    haloClass: "orb:bg-[var(--muted)]/20",
    outerClass: "orb:bg-[var(--muted)]/10",
    shortLabel: "Нет данных",
    label: "Статус неизвестен",
  },
};

function ServiceStatusValue({
  state,
  detail,
  displayLabel,
  pendingCount = 0,
}: ServiceStatusProps & { displayLabel?: string }) {
  const meta = STATE_META[state] ?? STATE_META.unknown;
  const accessibleText = detail ? `${meta.label}. ${detail}` : meta.label;

  return (
    <div
      role="status"
      aria-label={`Состояние сервиса: ${accessibleText}`}
      title={accessibleText}
      className="orb:min-h-[44px] orb:md:min-h-[var(--button-h)] orb:px-1.5 orb:md:px-2 orb:inline-flex orb:items-center orb:gap-1.5 orb:select-none"
    >
      <span
        className="orb:relative orb:w-6 orb:h-6 orb:inline-flex orb:items-center orb:justify-center orb:shrink-0"
        aria-hidden="true"
      >
        <span
          className={cn(
            "orb:absolute orb:w-[22px] orb:h-[22px] orb:rounded-full",
            meta.outerClass,
            meta.animateHalo && "lyb-status-halo",
          )}
        />
        <span
          className={cn(
            "orb:absolute orb:w-[14px] orb:h-[14px] orb:rounded-full",
            meta.haloClass,
            meta.animateHalo && "lyb-status-halo",
          )}
        />
        <span className={cn("orb:relative orb:w-2 orb:h-2 orb:rounded-full", meta.dotClass)} />
      </span>
      <span
        className={cn(
          "orb:hidden orb:md:inline orb:text-[13px] orb:leading-[18px] orb:font-medium orb:whitespace-nowrap",
          meta.colorClass,
        )}
      >
        {displayLabel || meta.shortLabel}
      </span>
      {pendingCount > 0 && (
        <span
          className="orb:w-1.5 orb:h-1.5 orb:rounded-full orb:bg-[var(--accent)] orb:shrink-0"
          aria-hidden="true"
        />
      )}
    </div>
  );
}


export function SystemStatusPopover({ items, title = "Состояние системы", diagnosticsLabel = "Открыть диагностику", onDiagnostics }: {
  items: readonly DiagnosticRecord[]; title?: string; diagnosticsLabel?: string; onDiagnostics?: (componentId?: string) => void;
}) {
  return <section aria-label={title} className="orb:space-y-3"><h2 className="orb:font-semibold">{title}</h2>
    {items.map(item => <div key={item.id} className="orb:flex orb:items-start orb:justify-between orb:gap-2">
      <div className="orb:min-w-0"><button type="button" className="orb:text-sm orb:font-medium orb:text-left orb:cursor-pointer orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent)]" onClick={() => onDiagnostics?.(item.id)}>{item.name}</button><p className="orb:text-xs orb:text-[var(--secondary)]">{item.message}</p></div>
      <StatusIndicator status={item.status} label={item.status === "healthy" ? "✓" : item.status === "unknown" || item.status === "disabled" ? "—" : "!"} />
    </div>)}{onDiagnostics && <Button variant="secondary" onClick={() => onDiagnostics()}>{diagnosticsLabel}</Button>}
  </section>;
}
export function ServiceStatus(props: ServiceStatusProps) {
  const [open, setOpen] = useState(false);
  const mobile = useIsMobileViewport();
  if (!props.problems) return <ServiceStatusValue {...props} />;
  const items = [...new Map(props.problems.map(item => [item.id, item])).values()];
  const active = items.filter(item => item.status !== "healthy" && item.status !== "disabled");
  const state: ServiceState = active.some(item => item.status === "error") ? "error"
    : active.some(item => item.status === "warning") ? "degraded"
    : active.length ? "unknown" : items.length ? "healthy" : "unknown";
  const labels = props.labels ?? { title: "Состояние системы", diagnostics: "Открыть диагностику", normal: "Всё работает", problems: "Проблем" };
  const trigger = <button type="button" aria-label={`${labels.title}: ${active.length}`} aria-expanded={open}
    className="orb:cursor-pointer orb:rounded-full orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent)]" onClick={mobile ? () => setOpen(true) : undefined}>
    <ServiceStatusValue state={state} displayLabel={!items.length ? labels.unknown ?? "Нет данных" : active.length ? `${labels.problems}: ${active.length}` : labels.normal} />
  </button>;
  const content = <SystemStatusPopover items={items} title={labels.title} diagnosticsLabel={labels.diagnostics} onDiagnostics={props.onDiagnostics ? (id) => { setOpen(false); props.onDiagnostics?.(id); } : undefined} />;
  return mobile ? <>{trigger}<BottomSheet open={open} onOpenChange={setOpen} title={labels.title}>{content}</BottomSheet></>
    : <Popover open={open} onOpenChange={setOpen} trigger={trigger}>{content}</Popover>;
}
