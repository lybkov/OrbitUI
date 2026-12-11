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

export function ServiceStatus({
  state,
  detail,
  pendingCount = 0,
}: ServiceStatusProps) {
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
        {meta.shortLabel}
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
