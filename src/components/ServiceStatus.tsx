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
    colorClass: "text-[var(--success)]",
    dotClass: "bg-[var(--success)]",
    haloClass: "bg-[var(--success)]/20",
    outerClass: "bg-[var(--success)]/10",
    shortLabel: "Онлайн",
    label: "Сервис работает штатно",
    animateHalo: true,
  },
  syncing: {
    colorClass: "text-[var(--accent-ink)]",
    dotClass: "bg-[var(--accent)]",
    haloClass: "bg-[var(--accent)]/20",
    outerClass: "bg-[var(--accent)]/10",
    shortLabel: "Синхронизация",
    label: "Синхронизация выполняется",
    animateHalo: true,
  },
  degraded: {
    colorClass: "text-[var(--warning)]",
    dotClass: "bg-[var(--warning)]",
    haloClass: "bg-[var(--warning)]/20",
    outerClass: "bg-[var(--warning)]/10",
    shortLabel: "Нестабильно",
    label: "Работа с ограничениями",
  },
  error: {
    colorClass: "text-[var(--danger)]",
    dotClass: "bg-[var(--danger)]",
    haloClass: "bg-[var(--danger)]/20",
    outerClass: "bg-[var(--danger)]/10",
    shortLabel: "Недоступен",
    label: "Ошибка сервиса",
  },
  offline: {
    colorClass: "text-[var(--danger)]",
    dotClass: "bg-[var(--danger)]",
    haloClass: "bg-[var(--danger)]/20",
    outerClass: "bg-[var(--danger)]/10",
    shortLabel: "Недоступен",
    label: "Сервис недоступен",
  },
  paused: {
    colorClass: "text-[var(--muted)]",
    dotClass: "bg-[var(--muted)]",
    haloClass: "bg-[var(--muted)]/20",
    outerClass: "bg-[var(--muted)]/10",
    shortLabel: "Пауза",
    label: "Синхронизация приостановлена",
  },
  stale: {
    colorClass: "text-[var(--muted)]",
    dotClass: "bg-[var(--muted)]",
    haloClass: "bg-[var(--muted)]/20",
    outerClass: "bg-[var(--muted)]/10",
    shortLabel: "Устарело",
    label: "Данные устарели",
  },
  unknown: {
    colorClass: "text-[var(--muted)]",
    dotClass: "bg-[var(--muted)]",
    haloClass: "bg-[var(--muted)]/20",
    outerClass: "bg-[var(--muted)]/10",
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
      className="min-h-[44px] md:min-h-[var(--button-h)] px-1.5 md:px-2 inline-flex items-center gap-1.5 select-none"
    >
      <span
        className="relative w-6 h-6 inline-flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <span
          className={cn(
            "absolute w-[22px] h-[22px] rounded-full",
            meta.outerClass,
            meta.animateHalo && "lyb-status-halo",
          )}
        />
        <span
          className={cn(
            "absolute w-[14px] h-[14px] rounded-full",
            meta.haloClass,
            meta.animateHalo && "lyb-status-halo",
          )}
        />
        <span className={cn("relative w-2 h-2 rounded-full", meta.dotClass)} />
      </span>
      <span
        className={cn(
          "hidden md:inline text-[13px] leading-[18px] font-medium whitespace-nowrap",
          meta.colorClass,
        )}
      >
        {meta.shortLabel}
      </span>
      {pendingCount > 0 && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
