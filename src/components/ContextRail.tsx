import { ChevronDown, ChevronUp, PanelRightClose, PanelRightOpen } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { BottomSheet } from "./Modal";
import { Tooltip } from "./Tooltip";

export type ContextRailSurface = "panel" | "frameless";
export type ContextRailMobileMode = "bottom-sheet" | "inline";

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
  /** Visual container mode on desktop: wrapped glass panel (default) or frameless widget stack */
  surface?: ContextRailSurface;
  /** Responsive presentation on tablet/mobile (< lg): floating BottomSheet (default) or inline collapsible block */
  mobileMode?: ContextRailMobileMode;
  /** Mobile/tablet drawer or inline block open state */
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
  surface = "panel",
  mobileMode = "bottom-sheet",
  mobileOpen = false,
  onMobileOpenChange,
  className,
}: ContextRailProps) {
  const isFrameless = surface === "frameless";

  return (
    <>
      {/* Desktop Collapsible Rail + Compact Strip */}
      <aside
        aria-label={title}
        data-orbit-context-rail="true"
        data-surface={surface}
        data-collapsed={collapsed ? "true" : "false"}
        style={{ width: collapsed ? 44 : width }}
        className={cn(
          "orb:hidden orb:lg:flex orb:flex-col orb:shrink-0 orb:self-start",
          "orb:transition-[width] orb:duration-200 orb:ease-[var(--ease)]",
          isFrameless
            ? "orb:bg-transparent orb:border-0 orb:shadow-none"
            : cn(
                "orb:sticky orb:top-6 orb:max-h-[calc(100dvh-48px)] orb:rounded-[var(--r-lg)] orb:border orb:border-[var(--glass-border)]",
                "orb:bg-[var(--glass-bg)] orb:backdrop-blur-[var(--blur)] orb:shadow-[var(--glass-shadow)] orb:overflow-hidden",
              ),
          className,
        )}
      >
        {collapsed ? (
          <div
            className={cn(
              "orb:flex orb:flex-col orb:items-center orb:gap-3 orb:py-2.5 orb:px-1.5",
              isFrameless &&
                "orb:rounded-[var(--r-lg)] orb:border orb:border-[var(--border)] orb:bg-[var(--surface)]",
            )}
          >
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
        ) : isFrameless ? (
          <div className="orb:flex orb:flex-col orb:gap-3 orb:w-full orb:min-w-0">
            {collapsible && (
              <div className="orb:flex orb:items-center orb:justify-end">
                <Tooltip content="Свернуть панель" side="left">
                  <button
                    type="button"
                    aria-label="Свернуть панель"
                    aria-expanded={true}
                    onClick={() => onCollapsedChange?.(true)}
                    className="orb:inline-flex orb:items-center orb:gap-1.5 orb:h-7 orb:px-2 orb:rounded-[var(--r-sm)] orb:text-[12px] orb:text-[var(--muted)] hover:orb:bg-[var(--surface)] hover:orb:text-[var(--text)] orb:transition-colors"
                  >
                    <PanelRightClose className="orb:w-3.5 orb:h-3.5" strokeWidth={1.75} />
                    <span>Свернуть</span>
                  </button>
                </Tooltip>
              </div>
            )}
            <div className="orb:space-y-3 orb:min-w-0">{children}</div>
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

      {/* Mobile & Tablet Presentation */}
      {mobileMode === "inline" ? (
        <section
          aria-label={title}
          data-orbit-context-rail-inline="true"
          className="orb:lg:hidden orb:w-full orb:min-w-0"
        >
          <button
            type="button"
            aria-expanded={mobileOpen}
            onClick={() => onMobileOpenChange?.(!mobileOpen)}
            className={cn(
              "orb:flex orb:w-full orb:items-center orb:justify-between orb:gap-2 orb:min-h-[44px] orb:px-3.5 orb:py-2",
              "orb:rounded-[var(--r-md)] orb:border orb:border-[var(--border)] orb:bg-[var(--surface)]",
              "orb:text-[13px] orb:font-semibold orb:text-[var(--heading)] orb:transition-colors hover:orb:border-[var(--accent)]/40",
            )}
          >
            <span className="orb:inline-flex orb:items-center orb:gap-2 orb:min-w-0">
              <PanelRightOpen className="orb:w-4 orb:h-4 orb:text-[var(--accent-ink)] orb:shrink-0" strokeWidth={1.75} />
              <span className="orb:truncate">{title}</span>
            </span>
            {mobileOpen ? (
              <ChevronUp className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
            )}
          </button>
          {mobileOpen && (
            <div className="orb:mt-3 orb:space-y-3 orb:min-w-0">{children}</div>
          )}
        </section>
      ) : (
        <>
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
      )}
    </>
  );
}
