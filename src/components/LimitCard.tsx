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
    <Card className={cn("orb:space-y-3", className)}>
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
        <div className="orb:min-w-0">
          <h3 className="orb:text-[15px] orb:leading-[20px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
            {title}
          </h3>
          {description && (
            <p className="orb:mt-0.5 orb:text-[12px] orb:leading-[17px] orb:text-[var(--secondary)]">
              {description}
            </p>
          )}
        </div>
        <Badge tone={badgeTone}>{Math.round(percent)}%</Badge>
      </div>

      <div className="orb:space-y-1.5">
        <div className="orb:flex orb:items-baseline orb:justify-between orb:text-[13px] tabular-nums">
          <span className="orb:font-semibold orb:text-[var(--heading)]">
            {current}
            {unit ? ` ${unit}` : ""}
          </span>
          <span className="orb:text-[var(--muted)]">
            из {limit}
            {unit ? ` ${unit}` : ""}
          </span>
        </div>
        <ProgressBar percent={percent} tone={tone} />
      </div>

      {(resetLabel || action) && (
        <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:pt-1 orb:text-[12px] orb:text-[var(--muted)]">
          <span>{resetLabel}</span>
          {action}
        </div>
      )}
    </Card>
  );
}
