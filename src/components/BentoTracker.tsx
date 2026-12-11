import { Clock, Plus } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Card } from "./Card";
import { IconTile } from "./IconTile";
import { ProgressBar, ProgressTone } from "./ProgressCell";

export interface BentoTrackerPreset {
  id: string;
  label: string;
  amount: number;
}

export interface BentoTrackerProps {
  title: string;
  current: number;
  target: number;
  unit?: string;
  subtitle?: string;
  presets?: BentoTrackerPreset[];
  onAdd?: (amount: number) => void;
  formatValue?: (val: number) => string;
  actions?: ReactNode;
  className?: string;
}

export function BentoTracker({
  title,
  current,
  target,
  unit = "",
  subtitle,
  presets = [],
  onAdd,
  formatValue,
  actions,
  className,
}: BentoTrackerProps) {
  const safeTarget = target > 0 ? target : 1;
  const percent = Math.min(100, Math.max(0, (current / safeTarget) * 100));
  const tone: ProgressTone = percent >= 100 ? "success" : "accent";
  const fmt = (v: number) => (formatValue ? formatValue(v) : `${v}${unit ? ` ${unit}` : ""}`);

  return (
    <Card className={cn("orb:flex orb:flex-col orb:justify-between orb:gap-4", className)}>
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
        <div className="orb:flex orb:items-center orb:gap-3 orb:min-w-0">
          <IconTile icon={Clock} size="md" tone={tone === "success" ? "success" : "accent"} />
          <div className="orb:min-w-0">
            <h3 className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="orb:text-[12px] orb:leading-[17px] orb:text-[var(--muted)] orb:truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {actions}
      </div>

      <div className="orb:space-y-2">
        <div className="orb:flex orb:items-baseline orb:justify-between tabular-nums">
          <span className="orb:text-[24px] orb:leading-[30px] orb:font-bold orb:text-[var(--heading)]">
            {fmt(current)}
          </span>
          <span className="orb:text-[13px] orb:text-[var(--muted)]">Цель: {fmt(target)}</span>
        </div>
        <ProgressBar percent={percent} tone={tone} />
      </div>

      {presets.length > 0 && onAdd && (
        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:pt-1">
          {presets.map((p) => (
            <Button
              key={p.id}
              type="button"
              variant="quick"
              onClick={() => onAdd(p.amount)}
              className="orb:h-8 orb:px-2.5 orb:text-[12px]"
            >
              <Plus className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              <span>{p.label}</span>
            </Button>
          ))}
        </div>
      )}
    </Card>
  );
}
