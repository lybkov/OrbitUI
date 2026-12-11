import { cn } from "../lib/cn";

export type ProgressTone = "accent" | "success" | "warning" | "danger" | "neutral";

export type ProgressValue =
  | { kind: "known"; value: number; total: number; estimated?: boolean }
  | { kind: "unknown" | "restricted" | "indeterminate" };

export interface ProgressBarProps {
  percent: number | null;
  tone?: ProgressTone;
  indeterminate?: boolean;
  label?: string;
  valueText?: string;
  className?: string;
}

const FILL_CLASSES: Record<ProgressTone, string> = {
  accent: "bg-[var(--accent)]",
  success: "bg-[var(--success)]",
  warning: "bg-[var(--warning)]",
  danger: "bg-[var(--danger)]",
  neutral: "bg-[var(--muted)]",
};

export function ProgressBar({
  percent,
  tone = "accent",
  indeterminate = false,
  label,
  valueText,
  className,
}: ProgressBarProps) {
  const clamped = percent !== null && Number.isFinite(percent)
    ? Math.max(0, Math.min(100, percent))
    : null;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={clamped !== null ? 0 : undefined}
      aria-valuemax={clamped !== null ? 100 : undefined}
      aria-valuenow={clamped !== null ? Math.round(clamped) : undefined}
      aria-valuetext={valueText}
      className={cn(
        "h-[6px] w-full rounded-full bg-[var(--input)] overflow-hidden",
        className,
      )}
    >
      {indeterminate ? (
        <div className="h-full w-1/3 rounded-full bg-[var(--accent)] animate-pulse" />
      ) : clamped !== null && clamped > 0 ? (
        <div
          className={cn("h-full rounded-full transition-[width] duration-[220ms] ease-[var(--ease)]", FILL_CLASSES[tone])}
          style={{ width: `${clamped}%` }}
        />
      ) : null}
    </div>
  );
}

export interface ProgressCellProps {
  label: string;
  value: ProgressValue;
  semantics: "goal" | "limit" | "fraction" | "operation";
  tone?: ProgressTone;
  unit?: string;
  locale?: string;
  className?: string;
}

export function ProgressCell({
  label,
  value,
  semantics,
  tone,
  unit = "",
  locale = "ru-RU",
  className,
}: ProgressCellProps) {
  const fmt = new Intl.NumberFormat(locale);

  if (value.kind === "unknown" || value.kind === "restricted") {
    const text = value.kind === "restricted" ? "Скрыто" : "Нет данных";
    return (
      <div className={cn("flex items-center gap-2 min-w-[120px]", className)}>
        <ProgressBar percent={null} tone="neutral" label={label} valueText={text} className="flex-1" />
        <span className="text-[12px] leading-[16px] text-[var(--muted)] tabular-nums shrink-0">
          —
        </span>
      </div>
    );
  }

  if (value.kind === "indeterminate") {
    return (
      <div className={cn("flex items-center gap-2 min-w-[120px]", className)}>
        <ProgressBar percent={null} indeterminate label={label} valueText="Выполняется" className="flex-1" />
        <span className="text-[12px] leading-[16px] text-[var(--secondary)] tabular-nums shrink-0">
          …
        </span>
      </div>
    );
  }

  if (value.kind !== "known") {
    return null;
  }

  const { value: rawValue, total, estimated } = value;
  if (!Number.isFinite(rawValue) || !Number.isFinite(total) || total <= 0) {
    return (
      <div className={cn("flex items-center gap-2 min-w-[120px]", className)}>
        <ProgressBar percent={null} tone="neutral" label={label} valueText="Нет данных" className="flex-1" />
        <span className="text-[12px] leading-[16px] text-[var(--muted)] tabular-nums shrink-0">
          —
        </span>
      </div>
    );
  }

  const rawPercent = (rawValue / total) * 100;
  const roundedPercent = Math.round(rawPercent);
  const isExceeded = semantics === "limit" && rawValue > total;

  const resolvedTone: ProgressTone =
    tone ??
    (isExceeded
      ? "danger"
      : semantics === "goal" && rawPercent >= 100
        ? "success"
        : "accent");

  const prefix = estimated ? "≈" : "";
  const formattedPct = `${prefix}${fmt.format(roundedPercent)}%`;
  const valueText = unit
    ? `${prefix}${fmt.format(rawValue)} / ${fmt.format(total)} ${unit} (${formattedPct})`
    : formattedPct;

  return (
    <div className={cn("flex items-center gap-2 min-w-[120px]", className)}>
      <ProgressBar
        percent={rawPercent}
        tone={resolvedTone}
        label={label}
        valueText={valueText}
        className="flex-1"
      />
      <span
        className={cn(
          "text-[12px] leading-[16px] tabular-nums shrink-0 min-w-[40px] text-right font-medium",
          isExceeded ? "text-[var(--danger)]" : "text-[var(--secondary)]",
        )}
      >
        {formattedPct}
      </span>
    </div>
  );
}
