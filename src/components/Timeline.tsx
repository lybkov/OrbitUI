import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type TimelineTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp?: string;
  tone?: TimelineTone;
  icon?: LucideIcon;
  meta?: ReactNode;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const DOT_TONES: Record<TimelineTone, string> = {
  neutral: "bg-[var(--muted)]",
  accent: "bg-[var(--accent-solid)]",
  success: "bg-[var(--success)]",
  warning: "bg-[var(--warning)]",
  danger: "bg-[var(--danger)]",
};

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn("relative space-y-4", className)}>
      {items.map((item, idx) => {
        const Icon = item.icon;
        const tone = item.tone ?? "accent";
        const isLast = idx === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3.5 pl-1">
            <div className="relative flex flex-col items-center shrink-0">
              {Icon ? (
                <span className="w-7 h-7 rounded-full bg-[var(--input)] border border-[var(--border)] text-[var(--accent-ink)] inline-grid place-items-center z-10">
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                </span>
              ) : (
                <span className={cn("w-2.5 h-2.5 rounded-full mt-1.5 z-10", DOT_TONES[tone])} />
              )}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="w-px flex-1 bg-[var(--divider)] mt-1.5 -mb-2"
                />
              )}
            </div>

            <div className="flex-1 min-w-0 pb-1 space-y-0.5">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <p className="text-[14px] leading-[20px] font-medium text-[var(--heading)]">
                  {item.title}
                </p>
                {item.timestamp && (
                  <span className="text-[12px] leading-[16px] text-[var(--muted)] tabular-nums">
                    {item.timestamp}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="text-[13px] leading-[19px] text-[var(--secondary)]">
                  {item.description}
                </p>
              )}
              {item.meta && <div className="pt-1">{item.meta}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
