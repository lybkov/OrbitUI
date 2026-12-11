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
    <ol className={cn("orb:relative orb:space-y-4", className)}>
      {items.map((item, idx) => {
        const Icon = item.icon;
        const tone = item.tone ?? "accent";
        const isLast = idx === items.length - 1;
        return (
          <li key={item.id} className="orb:relative orb:flex orb:gap-3.5 orb:pl-1">
            <div className="orb:relative orb:flex orb:flex-col orb:items-center orb:shrink-0">
              {Icon ? (
                <span className="orb:w-7 orb:h-7 orb:rounded-full orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:text-[var(--accent-ink)] orb:inline-grid orb:place-items-center orb:z-10">
                  <Icon className="orb:w-3.5 orb:h-3.5" strokeWidth={1.85} aria-hidden="true" />
                </span>
              ) : (
                <span className={cn("orb:w-2.5 orb:h-2.5 orb:rounded-full orb:mt-1.5 orb:z-10", DOT_TONES[tone])} />
              )}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="orb:w-px orb:flex-1 orb:bg-[var(--divider)] orb:mt-1.5 orb:-mb-2"
                />
              )}
            </div>

            <div className="orb:flex-1 orb:min-w-0 orb:pb-1 orb:space-y-0.5">
              <div className="orb:flex orb:items-baseline orb:justify-between orb:gap-2 orb:flex-wrap">
                <p className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--heading)]">
                  {item.title}
                </p>
                {item.timestamp && (
                  <span className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] tabular-nums">
                    {item.timestamp}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="orb:text-[13px] orb:leading-[19px] orb:text-[var(--secondary)]">
                  {item.description}
                </p>
              )}
              {item.meta && <div className="orb:pt-1">{item.meta}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
