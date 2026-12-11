import { useId } from "react";
import { cn } from "../lib/cn";

export type SparklineTone = "accent" | "success" | "warning" | "danger";

export interface SparklineProps {
  data: readonly number[];
  tone?: SparklineTone;
  width?: number;
  height?: number;
  fill?: boolean;
  ariaLabel?: string;
  className?: string;
}

const STROKE_VAR: Record<SparklineTone, string> = {
  accent: "var(--accent-ink)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
};

export function Sparkline({
  data,
  tone = "accent",
  width = 120,
  height = 36,
  fill = true,
  ariaLabel = "График динамики",
  className,
}: SparklineProps) {
  const gradId = useId();
  if (data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pad = 2;

  const pts = data.map((v, i) => {
    const x = data.length === 1 ? width / 2 : pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (v - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pts.join(" L ")}`;
  const areaPath = `${linePath} L ${(width - pad).toFixed(1)},${(height - pad).toFixed(1)} L ${pad.toFixed(1)},${(height - pad).toFixed(1)} Z`;
  const stroke = STROKE_VAR[tone];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel}
      className={cn("orb:overflow-visible orb:shrink-0", className)}
    >
      {fill && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.24" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      {fill && <path d={areaPath} fill={`url(#${gradId})`} />}
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
