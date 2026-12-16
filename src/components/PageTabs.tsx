import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { useOptionalOrbitNavigate } from "../lib/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

export interface PageTabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
  badge?: ReactNode;
  href?: string;
  disabled?: boolean;
  hidden?: boolean;
  content?: ReactNode;
}

export interface PageTabsProps {
  tabs: readonly PageTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, tab: PageTabItem) => void;
  variant?: "underline" | "pill";
  ariaLabel?: string;
  className?: string;
  children?: ReactNode;
}

export function PageTabs({
  tabs,
  value,
  defaultValue,
  onValueChange,
  variant = "underline",
  ariaLabel = "Разделы страницы",
  className,
  children,
}: PageTabsProps) {
  const onNavigate = useOptionalOrbitNavigate();
  const visibleTabs = tabs.filter((tab) => !tab.hidden);
  const firstTab = visibleTabs[0];
  if (!firstTab) return <>{children}</>;

  const firstId = firstTab.id;
  const resolvedValue =
    value && visibleTabs.some((t) => t.id === value) ? value : value !== undefined ? firstId : undefined;
  const resolvedDefault =
    defaultValue && visibleTabs.some((t) => t.id === defaultValue) ? defaultValue : firstId;

  const handleChange = (nextId: string) => {
    const tab = visibleTabs.find((t) => t.id === nextId);
    if (!tab) return;
    onValueChange?.(nextId, tab);
    if (tab.href && onNavigate) {
      onNavigate(tab.href);
    }
  };

  return (
    <Tabs
      value={resolvedValue}
      defaultValue={resolvedValue === undefined ? resolvedDefault : undefined}
      onValueChange={handleChange}
      className={cn("orb:flex orb:flex-col orb:gap-[var(--gap)] orb:min-w-0", className)}
    >
      <div className="orb:w-full orb:min-w-0 orb:overflow-x-auto orb-scrollbar">
        <TabsList variant={variant} aria-label={ariaLabel} className="orb:w-max orb:min-w-full">
          {visibleTabs.map((tab) => {
            const countBadge =
              tab.badge ??
              (typeof tab.count === "number" ? (
                <span className="orb:inline-flex orb:items-center orb:justify-center orb:min-w-[18px] orb:h-[18px] orb:px-1.5 orb:rounded-full orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:text-[11px] orb:leading-none orb:font-semibold tabular-nums">
                  {tab.count}
                </span>
              ) : undefined);
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                variant={variant}
                disabled={tab.disabled}
                badge={countBadge}
              >
                <span className="orb:inline-flex orb:items-center orb:gap-1.5">
                  {tab.icon && <span className="orb:shrink-0 orb:inline-flex">{tab.icon}</span>}
                  <span>{tab.label}</span>
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>
      {visibleTabs.some((t) => t.content !== undefined) &&
        visibleTabs.map((tab) =>
          tab.content !== undefined ? (
            <TabsContent key={tab.id} value={tab.id} className="orb:mt-0">
              {tab.content}
            </TabsContent>
          ) : null,
        )}
      {children}
    </Tabs>
  );
}
