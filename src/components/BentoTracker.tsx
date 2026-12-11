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
    <Card className={cn("flex flex-col justify-between gap-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <IconTile icon={Clock} size="md" tone={tone === "success" ? "success" : "accent"} />
          <div className="min-w-0">
            <h3 className="text-[16px] leading-[22px] font-semibold text-[var(--heading)] truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[12px] leading-[17px] text-[var(--muted)] truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {actions}
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between tabular-nums">
          <span className="text-[24px] leading-[30px] font-bold text-[var(--heading)]">
            {fmt(current)}
          </span>
          <span className="text-[13px] text-[var(--muted)]">Цель: {fmt(target)}</span>
        </div>
        <ProgressBar percent={percent} tone={tone} />
      </div>

      {presets.length > 0 && onAdd && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {presets.map((p) => (
            <Button
              key={p.id}
              type="button"
              variant="quick"
              onClick={() => onAdd(p.amount)}
              className="h-8 px-2.5 text-[12px]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{p.label}</span>
            </Button>
          ))}
        </div>
      )}
    </Card>
  );
}
