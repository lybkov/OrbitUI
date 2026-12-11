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
      ? "orb:text-[var(--success)]"
      : trend === "down"
        ? "orb:text-[var(--danger)]"
        : "orb:text-[var(--muted)]";

  const card = (
    <Card
      onClick={onClick}
      className={cn(
        "orb:h-full orb:w-full orb:flex orb:flex-col orb:justify-between orb:gap-3",
        onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40 orb:transition-colors",
        className,
      )}
    >
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
        <div className="orb:min-w-0">
          <p className="orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)] orb:truncate">
            {title}
          </p>
          <p className="orb:mt-1.5 orb:text-[28px] orb:leading-[34px] orb:font-bold orb:tracking-tight orb:text-[var(--heading)] tabular-nums">
            {value}
          </p>
        </div>
        {icon && <IconTile icon={icon} size="md" tone={tone} />}
      </div>

      {(delta || subtitle || footer) && (
        <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:pt-1 orb:text-[12px] orb:leading-[16px]">
          <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
            {delta && (
              <span className={cn("orb:inline-flex orb:items-center orb:gap-1 orb:font-medium tabular-nums orb:shrink-0", trendColor)}>
                {trend === "up" && <TrendingUp className="orb:w-3.5 orb:h-3.5" strokeWidth={2} aria-hidden="true" />}
                {trend === "down" && <TrendingDown className="orb:w-3.5 orb:h-3.5" strokeWidth={2} aria-hidden="true" />}
                {delta}
              </span>
            )}
            {subtitle && <span className="orb:text-[var(--muted)] orb:truncate">{subtitle}</span>}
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
