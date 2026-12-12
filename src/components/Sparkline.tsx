import { useId } from "react";
import { cn } from "../lib/cn";
export type SparklineTone = "accent" | "success" | "warning" | "danger";
export interface SparklineProps {
  data: readonly (number | null)[];
  tone?: SparklineTone;
  width?: number;
  height?: number;
  fill?: boolean;
  variant?: "line" | "area" | "bar";
  domain?: readonly [number, number];
  responsive?: boolean;
  ariaLabel?: string;
  className?: string;
}
const colors: Record<SparklineTone, string> = {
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
  variant,
  domain,
  responsive = false,
  ariaLabel = "График динамики",
  className,
}: SparklineProps) {
  const id = useId();
  const values = data.filter(
    (v): v is number => v !== null && Number.isFinite(v),
  );
  if (!values.length) return null;
  const min = domain?.[0] ?? Math.min(...values),
    max = domain?.[1] ?? Math.max(...values),
    span = max - min || 1,
    pad = 2;
  const x = (i: number) =>
    data.length === 1
      ? width / 2
      : pad + (i / (data.length - 1)) * (width - pad * 2);
  const y = (v: number) =>
    pad + (1 - Math.max(0, Math.min(1, (v - min) / span))) * (height - pad * 2);
  const segments: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  data.forEach((v, i) => {
    if (v === null || !Number.isFinite(v)) {
      if (current.length) segments.push(current);
      current = [];
    } else current.push({ x: x(i), y: y(v) });
  });
  if (current.length) segments.push(current);
  const area = variant === "area" || (!variant && fill),
    color = colors[tone];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={responsive ? "100%" : width}
      height={height}
      role="img"
      aria-label={ariaLabel}
      className={cn("orb:shrink-0 orb:max-w-full", className)}
    >
      {area && (
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      {variant === "bar"
        ? data.map((v, i) =>
            v === null || !Number.isFinite(v) ? null : (
              <rect
                key={i}
                x={pad + (i * (width - pad * 2)) / data.length}
                y={y(v)}
                width={Math.max(0.5, ((width - pad * 2) / data.length) * 0.65)}
                height={Math.max(0, height - pad - y(v))}
                rx="1"
                fill={color}
              />
            ),
          )
        : segments.map((s, i) => {
            const path =
              "M " +
              s.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" L ");
            return (
              <g key={i}>
                {area && (
                  <path
                    d={`${path} L ${s[s.length - 1]!.x},${height - pad} L ${s[0]!.x},${height - pad} Z`}
                    fill={`url(#${id})`}
                  />
                )}
                <path
                  d={path}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
    </svg>
  );
}
