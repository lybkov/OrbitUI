import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { BentoCell } from "./Bento";
import { Card } from "./Card";
import { IconTile, IconTileTone } from "./IconTile";

export type MetricTrend = "up" | "down" | "neutral";

export interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  delta?: string;
  trend?: MetricTrend;
  icon?: LucideIcon;
  tone?: IconTileTone;
  span?: number;
  footer?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  delta,
  trend = "neutral",
  icon,
  tone = "accent",
  span,
  footer,
  onClick,
  className,
}: MetricCardProps) {
  const trendColor =
    trend === "up"
      ? "text-[var(--success)]"
      : trend === "down"
        ? "text-[var(--danger)]"
        : "text-[var(--muted)]";

  const card = (
    <Card
      onClick={onClick}
      className={cn(
        "h-full w-full flex flex-col justify-between gap-3",
        onClick && "cursor-pointer hover:border-[var(--accent)]/40 transition-colors",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] leading-[18px] font-medium text-[var(--secondary)] truncate">
            {title}
          </p>
          <p className="mt-1.5 text-[28px] leading-[34px] font-bold tracking-tight text-[var(--heading)] tabular-nums">
            {value}
          </p>
        </div>
        {icon && <IconTile icon={icon} size="md" tone={tone} />}
      </div>

      {(delta || subtitle || footer) && (
        <div className="flex items-center justify-between gap-2 pt-1 text-[12px] leading-[16px]">
          <div className="flex items-center gap-2 min-w-0">
            {delta && (
              <span className={cn("inline-flex items-center gap-1 font-medium tabular-nums shrink-0", trendColor)}>
                {trend === "up" && <TrendingUp className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
                {trend === "down" && <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
                {delta}
              </span>
            )}
            {subtitle && <span className="text-[var(--muted)] truncate">{subtitle}</span>}
          </div>
          {footer}
        </div>
      )}
    </Card>
  );

  if (span !== undefined) {
    return <BentoCell span={span}>{card}</BentoCell>;
  }

  return card;
}
