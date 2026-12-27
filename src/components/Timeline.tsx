import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type TimelineTone = "neutral" | "accent" | "success" | "warning" | "danger";
export type TimelineVariant = "list" | "feed";

export interface TimelineItem {
  id: string;
  title?: ReactNode;
  description?: string;
  timestamp?: string;
  tone?: TimelineTone;
  icon?: LucideIcon;
  meta?: ReactNode;
  /** Custom rich content rendered to the right of the timeline rail (e.g. a Card). */
  content?: ReactNode;
}

export interface TimelineGroup {
  id: string;
  label?: ReactNode;
  items: TimelineItem[];
}

export interface TimelineProps {
  items?: TimelineItem[];
  groups?: TimelineGroup[];
  variant?: TimelineVariant;
  /** Width of the left timestamp column on sm+ screens in feed variant (default: 44px). */
  timeColumnWidth?: number;
  className?: string;
}

const DOT_TONES: Record<TimelineTone, string> = {
  neutral: "orb:bg-[var(--muted)]",
  accent: "orb:bg-[var(--accent-solid)]",
  success: "orb:bg-[var(--success)]",
  warning: "orb:bg-[var(--warning)]",
  danger: "orb:bg-[var(--danger)]",
};

function renderFeedList(
  items: TimelineItem[],
  timeColumnWidth: number,
) {
  return (
    <ol className="orb:relative orb:space-y-3" data-orbit-timeline-feed="true">
      {items.map((item, idx) => {
        const tone = item.tone ?? "accent";
        const isLast = idx === items.length - 1;
        return (
          <li
            key={item.id}
            data-orbit-timeline-item={item.id}
            className="orb:relative orb:flex orb:items-stretch orb:gap-2.5 orb:sm:gap-3 orb:min-w-0"
          >
            {/* Left timestamp column (hidden on compact mobile < 640px) */}
            <div
              style={{ width: timeColumnWidth }}
              className="orb:hidden orb:sm:flex orb:shrink-0 orb:justify-end orb:pt-[18px] orb:pr-0.5"
            >
              {item.timestamp && (
                <span className="orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--muted)] tabular-nums">
                  {item.timestamp}
                </span>
              )}
            </div>

            {/* Vertical rail + 8px dot aligned with card header */}
            <div className="orb:relative orb:flex orb:flex-col orb:items-center orb:shrink-0 orb:w-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "orb:w-2 orb:h-2 orb:rounded-full orb:mt-[22px] orb:z-10 orb:shrink-0 orb:ring-2 orb:ring-[var(--bg)]",
                  DOT_TONES[tone],
                )}
              />
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="orb:w-px orb:flex-1 orb:bg-[var(--divider)] orb:mt-1 orb:-mb-7"
                />
              )}
            </div>

            {/* Content / Card slot */}
            <div className="orb:flex-1 orb:min-w-0">
              {item.content ?? (
                <div className="orb:space-y-0.5 orb:pt-3">
                  {item.title && (
                    <p className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--heading)]">
                      {item.title}
                    </p>
                  )}
                  {item.description && (
                    <p className="orb:text-[13px] orb:leading-[19px] orb:text-[var(--secondary)]">
                      {item.description}
                    </p>
                  )}
                  {item.meta && <div className="orb:pt-1">{item.meta}</div>}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Timeline({
  items = [],
  groups,
  variant = groups ? "feed" : "list",
  timeColumnWidth = 44,
  className,
}: TimelineProps) {
  if (groups && groups.length > 0) {
    return (
      <div className={cn("orb:space-y-6 orb:min-w-0", className)} data-orbit-timeline-groups="true">
        {groups.map((group) => (
          <section key={group.id} data-orbit-timeline-group={group.id} className="orb:space-y-3 orb:min-w-0">
            {group.label && (
              <h2 className="orb:text-[13px] orb:leading-[18px] orb:font-semibold orb:text-[var(--heading)] orb:tracking-tight">
                {group.label}
              </h2>
            )}
            {renderFeedList(group.items, timeColumnWidth)}
          </section>
        ))}
      </div>
    );
  }

  if (variant === "feed") {
    return <div className={cn("orb:min-w-0", className)}>{renderFeedList(items, timeColumnWidth)}</div>;
  }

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
              {item.content ?? (
                <>
                  <div className="orb:flex orb:items-baseline orb:justify-between orb:gap-2 orb:flex-wrap">
                    {item.title && (
                      <p className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--heading)]">
                        {item.title}
                      </p>
                    )}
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
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
