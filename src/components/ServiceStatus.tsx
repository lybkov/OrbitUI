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
  showArrow?: boolean;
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
    dotClass: "orb:bg-[var(--accent-ink)]",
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
          className="orb:w-1.5 orb:h-1.5 orb:rounded-full orb:bg-[var(--accent-ink)] orb:shrink-0"
          aria-hidden="true"
        />
      )}
    </div>
  );
}


const SEVERITY_ORDER: Record<DiagnosticRecord["status"], number> = {
  error: 0,
  warning: 1,
  unknown: 2,
  healthy: 3,
  disabled: 4,
};

export function SystemStatusPopover({
  items,
  state,
  detail,
  title = "Состояние системы",
  diagnosticsLabel = "Открыть диагностику",
  onDiagnostics,
}: {
  items: readonly DiagnosticRecord[];
  state?: ServiceState;
  detail?: string;
  title?: string;
  diagnosticsLabel?: string;
  onDiagnostics?: (componentId?: string) => void;
}) {
  const applicable = items.filter((item) => item.status !== "disabled");
  const issues = applicable
    .filter((item) => item.status !== "healthy")
    .sort((a, b) => (SEVERITY_ORDER[a.status] ?? 9) - (SEVERITY_ORDER[b.status] ?? 9));
  const visibleIssues = issues.slice(0, 3);
  const remainingCount = Math.max(0, issues.length - 3);
  const resolvedState: ServiceState =
    state ??
    (issues.some((i) => i.status === "error")
      ? "error"
      : issues.some((i) => i.status === "warning")
        ? "degraded"
        : issues.length > 0
          ? "unknown"
          : applicable.length > 0
            ? "healthy"
            : "unknown");

  const isUnknownOrStale =
    resolvedState === "unknown" ||
    resolvedState === "stale" ||
    resolvedState === "paused" ||
    applicable.length === 0;

  return (
    <section
      aria-label={title}
      className="orb:space-y-3 orb:w-full orb:min-w-0 orb:max-w-full orb:overflow-x-hidden orb:max-h-[calc(100dvh-100px)] orb:overflow-y-auto"
    >
      <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
        <h2 className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">{title}</h2>
        <span
          className={cn(
            "orb:w-2.5 orb:h-2.5 orb:rounded-full orb:shrink-0",
            (STATE_META[resolvedState] ?? STATE_META.unknown).dotClass,
          )}
          aria-hidden="true"
        />
      </div>

      {isUnknownOrStale && issues.length === 0 ? (
        <div className="orb:space-y-1">
          <p className="orb:text-sm orb:font-medium orb:text-[var(--text)]">
            {resolvedState === "stale" ? "Диагностические данные устарели" : "Нет актуальных данных"}
          </p>
          {detail ? <p className="orb:text-xs orb:text-[var(--secondary)]">{detail}</p> : null}
        </div>
      ) : issues.length === 0 ? (
        <div className="orb:space-y-1">
          <p className="orb:text-sm orb:font-medium orb:text-[var(--success)]">Все системы работают</p>
          <p className="orb:text-xs orb:text-[var(--secondary)]">
            {`${applicable.length} из ${applicable.length} проверок пройдено`}
          </p>
          {detail ? <p className="orb:text-xs orb:text-[var(--muted)]">{detail}</p> : null}
        </div>
      ) : (
        <div className="orb:space-y-2.5">
          <p className="orb:text-xs orb:font-medium orb:text-[var(--secondary)]">
            {`Обнаружены проблемы: ${issues.length}`}
          </p>
          <div className="orb:space-y-2">
            {visibleIssues.map((item) => (
              <div key={item.id} className="orb:flex orb:items-start orb:justify-between orb:gap-2">
                <div className="orb:min-w-0">
                  <button
                    type="button"
                    className="orb:text-xs orb:font-medium orb:text-left orb:text-[var(--text)] orb:cursor-pointer orb:hover:underline orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]"
                    onClick={() => onDiagnostics?.(item.id)}
                  >
                    {item.name}
                  </button>
                  {item.message ? (
                    <p className="orb:text-[11px] orb:text-[var(--secondary)] orb:truncate">
                      {item.message}
                    </p>
                  ) : null}
                </div>
                <StatusIndicator
                  status={item.status}
                  label={item.status === "unknown" ? "—" : "!"}
                />
              </div>
            ))}
          </div>
          {remainingCount > 0 ? (
            <p className="orb:text-xs orb:font-medium orb:text-[var(--muted)]">
              {`Ещё ${remainingCount} проблем`}
            </p>
          ) : null}
          {detail ? <p className="orb:text-[11px] orb:text-[var(--muted)]">{detail}</p> : null}
        </div>
      )}

      {onDiagnostics && (
        <Button variant="secondary" className="orb:w-full orb:min-w-0 orb:max-w-full orb:h-auto orb:min-h-8 orb:whitespace-normal orb:break-words orb:text-xs" onClick={() => onDiagnostics()}>
          {diagnosticsLabel}
        </Button>
      )}
    </section>
  );
}
export type AvatarStatusIndicatorTone = "none" | "warning" | "error" | "unknown";

export interface ServiceStatusSummary {
  state: ServiceState;
  items: DiagnosticRecord[];
  applicable: DiagnosticRecord[];
  active: DiagnosticRecord[];
  problemCount: number;
  indicatorTone: AvatarStatusIndicatorTone;
}

export function resolveServiceStatusSummary(props: ServiceStatusProps): ServiceStatusSummary {
  const items = props.problems
    ? [...new Map(props.problems.map((item) => [item.id, item])).values()]
    : [];
  const applicable = items.filter((item) => item.status !== "disabled");
  const active = applicable.filter((item) => item.status !== "healthy");

  const state: ServiceState = props.problems
    ? props.state === "stale" || props.state === "unknown" || props.state === "paused"
      ? props.state
      : active.some((item) => item.status === "error")
        ? "error"
        : active.some((item) => item.status === "warning")
          ? "degraded"
          : active.length
            ? "unknown"
            : applicable.length
              ? "healthy"
              : "unknown"
    : props.state;

  const indicatorTone: AvatarStatusIndicatorTone =
    state === "error" || state === "offline"
      ? "error"
      : state === "degraded"
        ? "warning"
        : state === "unknown" || state === "paused" || state === "stale"
          ? "unknown"
          : "none";

  const problemCount = props.problems
    ? active.length
    : state === "error" || state === "offline" || state === "degraded"
      ? 1
      : 0;

  return { state, items, applicable, active, problemCount, indicatorTone };
}

export function ServiceStatus(props: ServiceStatusProps) {
  const [open, setOpen] = useState(false);
  const mobile = useIsMobileViewport();
  if (!props.problems) return <ServiceStatusValue {...props} />;
  const { items, applicable, active, state } = resolveServiceStatusSummary(props);
  const labels = props.labels ?? { title: "Состояние системы", diagnostics: "Открыть диагностику", normal: "Всё работает", problems: "Проблем" };
  const trigger = <button type="button" aria-label={`${labels.title}: ${active.length}`} aria-expanded={open}
    className="orb:cursor-pointer orb:rounded-full orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]" onClick={mobile ? () => setOpen(true) : undefined}>
    <ServiceStatusValue state={state} displayLabel={!applicable.length || state === "stale" || state === "unknown" || state === "paused" ? labels.unknown ?? "Нет данных" : active.length ? `${labels.problems}: ${active.length}` : labels.normal} />
  </button>;
  const content = <SystemStatusPopover items={items} state={state} detail={props.detail} title={labels.title} diagnosticsLabel={labels.diagnostics} onDiagnostics={props.onDiagnostics ? (id) => { setOpen(false); props.onDiagnostics?.(id); } : undefined} />;
  return mobile ? <>{trigger}<BottomSheet open={open} onOpenChange={setOpen} title={labels.title}>{content}</BottomSheet></>
    : <Popover open={open} onOpenChange={setOpen} trigger={trigger} showArrow={props.showArrow ?? true}>{content}</Popover>;
}
