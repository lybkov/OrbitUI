import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type SmartHeaderSurface = "glass" | "plain";

export interface SmartHeaderProps {
  /** Primary page heading (rendered as h1/h2 at 26-28px semibold) */
  title: string;
  /** Subtitle line below title (e.g. current date or concise section description) */
  subtitle?: ReactNode;
  /** Optional small label above the title */
  eyebrow?: ReactNode;
  /** Optional status/count badge next to title */
  badge?: ReactNode;
  /** Accent primary CTA button placed on the right of Row 1 */
  primaryAction?: ReactNode;
  /** Additional Row 1 actions rendered beside primaryAction */
  actions?: ReactNode;
  /** Segmented switcher / tabs / count indicator placed on the left of Row 2 */
  segmented?: ReactNode;
  /** Inline filter controls (Select, SearchInput, filter buttons) in Row 2 */
  filters?: ReactNode;
  /** Right-aligned utility controls in Row 2 (e.g. hotkeys, context rail toggle) */
  secondaryActions?: ReactNode;
  /** Optional extra content row inside the header container */
  children?: ReactNode;
  /** Visual surface mode: Liquid Glass container (default) or plain borderless block */
  surface?: SmartHeaderSurface;
  headingLevel?: 1 | 2;
  ariaLabel?: string;
  className?: string;
}

export function SmartHeader({
  title,
  subtitle,
  eyebrow,
  badge,
  primaryAction,
  actions,
  segmented,
  filters,
  secondaryActions,
  children,
  surface = "glass",
  headingLevel = 1,
  ariaLabel,
  className,
}: SmartHeaderProps) {
  const HeadingTag = headingLevel === 2 ? "h2" : "h1";
  const hasRow2 = Boolean(segmented || filters || secondaryActions);

  return (
    <header
      aria-label={ariaLabel}
      data-orbit-smart-header="true"
      data-surface={surface}
      className={cn(
        "orb:flex orb:flex-col orb:gap-3 orb:min-w-0 orb:w-full",
        surface === "glass" &&
          "orb:rounded-[22px] orb:p-4 orb:border orb:border-[var(--glass-border)] orb:bg-[var(--glass-bg)] orb:backdrop-blur-[var(--blur)] orb:shadow-[var(--glass-shadow)]",
        className,
      )}
    >
      {/* Row 1: Title + Subtitle + Primary / Row-1 Actions */}
      <div className="orb:flex orb:flex-wrap orb:items-start orb:justify-between orb:gap-3 orb:min-w-0">
        <div className="orb:min-w-0 orb:flex-1">
          {eyebrow && (
            <div className="orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--muted)] orb:mb-1">
              {eyebrow}
            </div>
          )}
          <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2.5 orb:min-w-0">
            <HeadingTag className="orb:m-0 orb:text-[26px] orb:sm:text-[28px] orb:leading-[32px] orb:sm:leading-[34px] orb:font-semibold orb:tracking-[-0.02em] orb:text-[var(--heading)] orb:break-words">
              {title}
            </HeadingTag>
            {badge}
          </div>
          {subtitle && (
            <div className="orb:mt-1 orb:text-[13px] orb:sm:text-[14px] orb:leading-[18px] orb:sm:leading-[20px] orb:text-[var(--secondary)]">
              {subtitle}
            </div>
          )}
        </div>

        {(actions || primaryAction) && (
          <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">
            {actions}
            {primaryAction}
          </div>
        )}
      </div>

      {/* Row 2: Segmented Switcher + Filters + Secondary Utility Controls */}
      {hasRow2 && (
        <div className="orb:flex orb:flex-wrap orb:xl:flex-nowrap orb:items-center orb:justify-between orb:gap-2 orb:min-w-0">
          <div className="orb:flex orb:flex-wrap orb:xl:flex-nowrap orb:items-center orb:gap-2 orb:min-w-0 orb:flex-1">
            {segmented}
            {filters}
          </div>
          {secondaryActions && (
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">
              {secondaryActions}
            </div>
          )}
        </div>
      )}

      {children}
    </header>
  );
}
