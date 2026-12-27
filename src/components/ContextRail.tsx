import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { BottomSheet } from "./Modal";
import { Tooltip } from "./Tooltip";

export interface ContextRailProps {
  children: ReactNode;
  title?: string;
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Compact strip content rendered when collapsed on desktop */
  compactStrip?: ReactNode;
  /** Width of the expanded rail in pixels (default: 296) */
  width?: number;
  /** Mobile/tablet drawer open state */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  className?: string;
}

export function ContextRail({
  children,
  title = "Контекстная панель",
  collapsible = true,
  collapsed = false,
  onCollapsedChange,
  compactStrip,
  width = 296,
  mobileOpen = false,
  onMobileOpenChange,
  className,
}: ContextRailProps) {
  return (
    <>
      {/* Desktop Collapsible Rail + Compact Strip (Variant C) */}
      <aside
        aria-label={title}
        data-orbit-context-rail="true"
        data-collapsed={collapsed ? "true" : "false"}
        style={{ width: collapsed ? 44 : width }}
        className={cn(
          "orb:hidden orb:lg:flex orb:flex-col orb:shrink-0 orb:sticky orb:top-6 orb:self-start",
          "orb:max-h-[calc(100dvh-48px)] orb:rounded-[var(--r-lg)] orb:border orb:border-[var(--glass-border)]",
          "orb:bg-[var(--glass-bg)] orb:backdrop-blur-[var(--blur)] orb:shadow-[var(--glass-shadow)]",
          "orb:transition-[width] orb:duration-200 orb:ease-[var(--ease)] orb:overflow-hidden",
          className,
        )}
      >
        {collapsed ? (
          <div className="orb:flex orb:flex-col orb:items-center orb:gap-3 orb:py-2.5 orb:px-1.5">
            {collapsible && (
              <Tooltip content={`Развернуть: ${title}`} side="left">
                <button
                  type="button"
                  aria-label={`Развернуть: ${title}`}
                  aria-expanded={false}
                  onClick={() => onCollapsedChange?.(false)}
                  className="orb:inline-flex orb:items-center orb:justify-center orb:w-8 orb:h-8 orb:rounded-[var(--r-sm)] orb:text-[var(--secondary)] hover:orb:bg-[var(--surface)] hover:orb:text-[var(--text)] orb:transition-colors"
                >
                  <PanelRightOpen className="orb:w-4 orb:h-4" strokeWidth={1.75} />
                </button>
              </Tooltip>
            )}
            {compactStrip}
          </div>
        ) : (
          <>
            <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:px-3.5 orb:py-2.5 orb:border-b orb:border-[var(--divider)] orb:shrink-0">
              <span className="orb:text-[13px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
                {title}
              </span>
              {collapsible && (
                <Tooltip content="Свернуть панель" side="left">
                  <button
                    type="button"
                    aria-label="Свернуть панель"
                    aria-expanded={true}
                    onClick={() => onCollapsedChange?.(true)}
                    className="orb:inline-flex orb:items-center orb:justify-center orb:w-7 orb:h-7 orb:rounded-[var(--r-sm)] orb:text-[var(--secondary)] hover:orb:bg-[var(--surface)] hover:orb:text-[var(--text)] orb:transition-colors"
                  >
                    <PanelRightClose className="orb:w-4 orb:h-4" strokeWidth={1.75} />
                  </button>
                </Tooltip>
              )}
            </div>
            <div className="orb:flex-1 orb:overflow-y-auto orb:overscroll-contain orb:p-3.5 orb:min-h-0">
              {children}
            </div>
          </>
        )}
      </aside>

      {/* Mobile & Tablet Trigger + BottomSheet */}
      <div className="orb:lg:hidden orb:fixed orb:right-3 orb:bottom-[calc(88px+env(safe-area-inset-bottom,0px))] orb:z-[90]">
        <button
          type="button"
          aria-label={title}
          aria-expanded={mobileOpen}
          onClick={() => onMobileOpenChange?.(true)}
          className={cn(
            "orb:inline-flex orb:items-center orb:gap-1.5 orb:min-h-[44px] orb:px-3.5 orb:rounded-full",
            "orb:border orb:border-[var(--glass-border)] orb:bg-[var(--elevated-bg)] orb:text-[var(--text)]",
            "orb:shadow-[var(--shadow-floating)] orb:backdrop-blur-[var(--blur)] orb:text-[13px] orb:font-medium",
          )}
        >
          <PanelRightOpen className="orb:w-4 orb:h-4 orb:text-[var(--accent-ink)]" strokeWidth={1.75} />
          <span className="orb:hidden orb:sm:inline">{title}</span>
        </button>
      </div>

      <BottomSheet
        open={mobileOpen}
        onOpenChange={(open) => onMobileOpenChange?.(open)}
        title={title}
      >
        <div className="orb:space-y-3">{children}</div>
      </BottomSheet>
    </>
  );
}
