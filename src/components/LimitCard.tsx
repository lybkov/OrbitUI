import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Badge, BadgeTone } from "./Badge";
import { Card } from "./Card";
import { ProgressBar, ProgressTone } from "./ProgressCell";

export interface LimitCardProps {
  title: string;
  current: number;
  limit: number;
  unit?: string;
  description?: string;
  resetLabel?: string;
  action?: ReactNode;
  className?: string;
}

export function LimitCard({
  title,
  current,
  limit,
  unit = "",
  description,
  resetLabel,
  action,
  className,
}: LimitCardProps) {
  const safeLimit = limit > 0 ? limit : 1;
  const percent = Math.min(100, Math.max(0, (current / safeLimit) * 100));
  const tone: ProgressTone =
    percent >= 95 ? "danger" : percent >= 80 ? "warning" : "accent";
  const badgeTone: BadgeTone =
    percent >= 95 ? "danger" : percent >= 80 ? "warning" : "success";

  return (
    <Card className={cn("space-y-3", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] leading-[20px] font-semibold text-[var(--heading)] truncate">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-[12px] leading-[17px] text-[var(--secondary)]">
              {description}
            </p>
          )}
        </div>
        <Badge tone={badgeTone}>{Math.round(percent)}%</Badge>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between text-[13px] tabular-nums">
          <span className="font-semibold text-[var(--heading)]">
            {current}
            {unit ? ` ${unit}` : ""}
          </span>
          <span className="text-[var(--muted)]">
            из {limit}
            {unit ? ` ${unit}` : ""}
          </span>
        </div>
        <ProgressBar percent={percent} tone={tone} />
      </div>

      {(resetLabel || action) && (
        <div className="flex items-center justify-between gap-2 pt-1 text-[12px] text-[var(--muted)]">
          <span>{resetLabel}</span>
          {action}
        </div>
      )}
    </Card>
  );
}
