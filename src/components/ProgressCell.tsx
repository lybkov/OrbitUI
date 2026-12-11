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
  accent: "orb:bg-[var(--accent)]",
  success: "orb:bg-[var(--success)]",
  warning: "orb:bg-[var(--warning)]",
  danger: "orb:bg-[var(--danger)]",
  neutral: "orb:bg-[var(--muted)]",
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
        "orb:h-[6px] orb:w-full orb:rounded-full orb:bg-[var(--input)] orb:overflow-hidden",
        className,
      )}
    >
      {indeterminate ? (
        <div className="orb:h-full orb:w-1/3 orb:rounded-full orb:bg-[var(--accent)] orb:animate-pulse" />
      ) : clamped !== null && clamped > 0 ? (
        <div
          className={cn("orb:h-full orb:rounded-full orb:transition-[width] orb:duration-[220ms] orb:ease-[var(--ease)]", FILL_CLASSES[tone])}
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
      <div className={cn("orb:flex orb:items-center orb:gap-2 orb:min-w-[120px]", className)}>
        <ProgressBar percent={null} tone="neutral" label={label} valueText={text} className="orb:flex-1" />
        <span className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] tabular-nums orb:shrink-0">
          —
        </span>
      </div>
    );
  }

  if (value.kind === "indeterminate") {
    return (
      <div className={cn("orb:flex orb:items-center orb:gap-2 orb:min-w-[120px]", className)}>
        <ProgressBar percent={null} indeterminate label={label} valueText="Выполняется" className="orb:flex-1" />
        <span className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--secondary)] tabular-nums orb:shrink-0">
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
      <div className={cn("orb:flex orb:items-center orb:gap-2 orb:min-w-[120px]", className)}>
        <ProgressBar percent={null} tone="neutral" label={label} valueText="Нет данных" className="orb:flex-1" />
        <span className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] tabular-nums orb:shrink-0">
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
    <div className={cn("orb:flex orb:items-center orb:gap-2 orb:min-w-[120px]", className)}>
      <ProgressBar
        percent={rawPercent}
        tone={resolvedTone}
        label={label}
        valueText={valueText}
        className="orb:flex-1"
      />
      <span
        className={cn(
          "orb:text-[12px] orb:leading-[16px] tabular-nums orb:shrink-0 orb:min-w-[40px] orb:text-right orb:font-medium",
          isExceeded ? "orb:text-[var(--danger)]" : "orb:text-[var(--secondary)]",
        )}
      >
        {formattedPct}
      </span>
    </div>
  );
}
