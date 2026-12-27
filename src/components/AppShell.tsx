import {
  ChevronDown,
  ChevronRight,
  LucideIcon,
  MoreHorizontal,
  Sun,
  Moon,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
} from "lucide-react";
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { OrbitNavigationContext, PageTitleContext } from "../lib/navigation";
import { useTheme } from "../theme/ThemeProvider";
import {
  GlobalSearchProvider,
  SearchEntry,
  SearchProvider,
  useGlobalSearch,
} from "./GlobalSearch";
import { BottomSheet } from "./Modal";
import { ContextRail, type ContextRailMobileMode, type ContextRailSurface } from "./ContextRail";
import { ProfileMenuContent } from "./ProfileMenu";
import { Popover } from "./Popover";
import { UserProfile } from "./UserProfile";
import { resolveServiceStatusSummary, ServiceState, ServiceStatusProps } from "./ServiceStatus";
import { ServiceSwitcher } from "./ServiceSwitcher";
import type { PublicServiceMenuItem } from "./serviceMenuUtils";
import { Tooltip, TooltipProvider } from "./Tooltip";

export interface AppNavItem {
  id: string;
  label: string;
  mobileLabel?: string;
  to?: string;
  href?: string;
  icon: LucideIcon;
  badge?: number;
  pinned?: "bottom";
  group?: string;
  children?: AppNavItem[];
  defaultExpanded?: boolean;
  keywords?: string[];
  onClick?: () => void;
}

export interface AppShellUser {
  name?: string;
  roleLabel?: string;
  accountKey?: string | null;
  avatarUrl?: string | null;
}

export interface AppShellServiceStatus extends ServiceStatusProps {
  state: ServiceState;
  serviceName?: string;
  detail?: string;
  pendingCount?: number;
}

export interface AppShellProps {
  appName?: string;
  appLogo?: ReactNode;
  pageTitle?: string;
  navigation?: AppNavItem[];
  showNavigationGroupLabels?: boolean;
  activePath?: string;
  navigationPath?: string;
  onNavigate?: (to: string, item?: AppNavItem) => void;
  searchProvider?: SearchProvider | SearchProvider[];
  searchProviders?: SearchProvider[];
  searchEntries?: SearchEntry[];
  searchContext?: string;
  /**
   * @deprecated Since 0.31.0 OrbitUI does not perform direct network requests.
   * Pass `serviceSwitcherItems`, `serviceSwitcherLoading`, `serviceSwitcherError`, and `onRefreshServices` instead.
   */
  serviceSwitcherUrl?: string;
  serviceSwitcherItems?: readonly PublicServiceMenuItem[];
  serviceSwitcherLoading?: boolean;
  serviceSwitcherError?: boolean;
  onRefreshServices?: () => void;
  /**
   * @deprecated Since 0.13.0 ServiceSwitcher is a mandatory AppShell element.
   * The value is ignored; remove the prop. Planned removal: next major version.
   */
  showServiceSwitcher?: boolean;
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
  /**
   * @deprecated Since 0.31.0 AppShell has no global top bar.
   */
  headerActions?: ReactNode;
  user?: AppShellUser;
  onLogout?: () => void;
  onEditProfile?: () => void;
  settingsPath?: string;
  settingsAccess?: boolean;
  settingsLabel?: string;
  settingsBadge?: number;
  settingsKeywords?: string[];
  layoutMode?: "default" | "wide" | "fullscreen" | "shell-less";
  expandedNavIds?: string[];
  onExpandedNavIdsChange?: (ids: string[]) => void;
  sidebarCollapsed?: boolean;
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  compactMode?: boolean;
  autoExpandActiveGroup?: boolean;
  singleOpenGroup?: boolean;
  preserveScroll?: boolean;
  contextRail?: ReactNode;
  contextRailTitle?: string;
  contextRailCollapsible?: boolean;
  contextRailCollapsed?: boolean;
  defaultContextRailCollapsed?: boolean;
  onContextRailCollapsedChange?: (collapsed: boolean) => void;
  contextRailCompactStrip?: ReactNode;
  contextRailWidth?: number;
  contextRailSurface?: ContextRailSurface;
  contextRailMobileMode?: ContextRailMobileMode;
  defaultContextRailMobileOpen?: boolean;
  children: ReactNode;
}

export interface NormalizedAppNavigation {
  mainItems: AppNavItem[];
  customBottomItems: AppNavItem[];
  settingsItem: AppNavItem | null;
  allItems: AppNavItem[];
}

export function normalizeAppNavigation({
  navigation = [],
  settingsPath,
  settingsAccess = true,
  settingsLabel,
  settingsBadge,
  settingsKeywords,
}: {
  navigation?: AppNavItem[];
  showNavigationGroupLabels?: boolean;
  settingsPath?: string;
  settingsAccess?: boolean;
  settingsLabel?: string;
  settingsBadge?: number;
  settingsKeywords?: string[];
}): NormalizedAppNavigation {
  const legacySettings = navigation.find((item) => item.id === "settings");
  const functionalItems = navigation.filter((item) => item.id !== "settings");
  const mainItems = functionalItems.filter((item) => item.pinned !== "bottom");
  const customBottomItems = functionalItems.filter((item) => item.pinned === "bottom");

  let settingsItem: AppNavItem | null = null;
  if (settingsAccess !== false && (settingsPath || legacySettings)) {
    settingsItem = {
      id: "settings",
      label: settingsLabel ?? legacySettings?.label ?? "Настройки",
      mobileLabel: legacySettings?.mobileLabel,
      to: settingsPath ?? legacySettings?.to ?? "/settings",
      href: settingsPath ? undefined : legacySettings?.href,
      icon: Settings,
      badge: settingsBadge ?? legacySettings?.badge,
      keywords: settingsKeywords ?? legacySettings?.keywords ?? ["настройки", "settings"],
      onClick: legacySettings?.onClick,
      pinned: "bottom",
    };
  }

  const flattenItems = (items: AppNavItem[]): AppNavItem[] =>
    items.flatMap((item) => (item.children?.length ? [item, ...flattenItems(item.children)] : [item]));

  const allItems = [
    ...flattenItems(mainItems),
    ...flattenItems(customBottomItems),
    ...(settingsItem ? [settingsItem] : []),
  ];

  return { mainItems, customBottomItems, settingsItem, allItems };
}

function hasActiveDescendant(item: AppNavItem, currentPath: string): boolean {
  if (!item.children?.length) return false;
  return item.children.some(
    (child) => isNavItemActive(child, currentPath) || hasActiveDescendant(child, currentPath),
  );
}

function isNavItemActive(item: AppNavItem, currentPath: string): boolean {
  const target = item.to ?? item.id;
  if (target === "/" || target === "home") {
    return currentPath === "/" || currentPath === "home";
  }
  return currentPath === target || currentPath.startsWith(`${target}/`);
}

function findMostSpecificActiveItem(items: AppNavItem[], currentPath: string): AppNavItem | undefined {
  let best: AppNavItem | undefined;
  let bestScore = -1;
  for (const item of items) {
    const target = item.to ?? item.id;
    const exact = target === "/" || target === "home" ? currentPath === "/" || currentPath === "home" : currentPath === target;
    const prefix = !exact && target !== "/" && target !== "home" && currentPath.startsWith(`${target}/`);
    if (exact || prefix) {
      const score = (exact ? 10_000 : 0) + target.length;
      if (score > bestScore) {
        best = item;
        bestScore = score;
      }
    }
  }
  return best;
}

function OrbitSidebar({
  appName,
  appLogo,
  nav,
  currentPath,
  onSelect,
  expandedIds,
  onToggleExpand,
  serviceSwitcherItems,
  serviceSwitcherLoading,
  serviceSwitcherError,
  onRefreshServices,
  currentServiceUrl,
  serviceStatus,
  userName,
  roleLabel,
  avatarUrl,
  onLogout,
  onEditProfile,
  sidebarCollapsed,
  showNavigationGroupLabels,
  onSidebarCollapsedChange,
  compactMode = false,
}: {
  appName: string;
  appLogo?: ReactNode;
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  serviceSwitcherItems?: readonly PublicServiceMenuItem[];
  serviceSwitcherLoading?: boolean;
  serviceSwitcherError?: boolean;
  onRefreshServices?: () => void;
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
  userName: string;
  roleLabel: string;
  avatarUrl?: string | null;
  onLogout?: () => void;
  onEditProfile?: () => void;
  showNavigationGroupLabels?: boolean;
  sidebarCollapsed: boolean;
  onSidebarCollapsedChange: (collapsed: boolean) => void;
  compactMode?: boolean;
  autoExpandActiveGroup?: boolean;
}) {
  const { openSearch } = useGlobalSearch();
  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  const { mainItems, customBottomItems, settingsItem, allItems } = nav;
  const activeId = findMostSpecificActiveItem(allItems, currentPath.split(/[?#]/)[0] || "/")?.id;
  const [popoverState, setPopoverState] = useState<{ item: AppNavItem } | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!sidebarCollapsed) setPopoverState(null);
  }, [sidebarCollapsed]);

  const handleNavKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const navEl = navRef.current;
    if (!navEl) return;
    const buttons = Array.from(navEl.querySelectorAll<HTMLButtonElement>('[data-orb-nav-btn="true"]'));
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      buttons[(idx + 1) % Math.max(1, buttons.length)]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      buttons[(idx - 1 + buttons.length) % Math.max(1, buttons.length)]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      buttons[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      buttons[buttons.length - 1]?.focus();
    }
  };

  const renderPopoverChildren = (items: AppNavItem[], depth = 0): ReactNode =>
    items.map((child) => {
      const Icon = child.icon;
      const active = child.id === activeId;
      return (
        <div key={child.id} className="orb:flex orb:flex-col orb:gap-0.5">
          <button role="menuitem"
            type="button"
            onClick={() => {
              onSelect(child);
              if (!child.children?.length || child.to || child.href) {
                setPopoverState(null);
              }
            }}
            style={depth > 0 ? { paddingLeft: `${12 + depth * 14}px` } : undefined}
            className={cn(
              "orb:w-full orb:h-[36px] orb:px-3 orb:rounded-[10px] orb:flex orb:items-center orb:gap-2.5 orb:text-[13px] orb:font-medium orb:transition-colors orb:cursor-pointer orb:text-left",
              active
                ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                : "orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
            )}
          >
            <Icon className="orb:w-4 orb:h-4 orb:shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span className="orb:truncate orb:flex-1">{child.label}</span>
          </button>
          {child.children?.length ? renderPopoverChildren(child.children, depth + 1) : null}
        </div>
      );
    });

  const renderItem = (item: AppNavItem, depth = 0, keyPrefix = "") => {
    const Icon = item.icon;
    const hasChildren = Boolean(item.children?.length);
    const hasOwnRoute = Boolean(item.to || item.href || item.onClick);
    const isExpanded = hasChildren && expandedIds.has(item.id);
    const isActive = !keyPrefix && item.id === activeId;
    const badgeCount = item.badge ?? 0;
    const badge =
      badgeCount > 0 ? (
        <span
          aria-label={`Уведомлений: ${badgeCount}`}
          className={cn(
            "orb:rounded-full orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:text-[10px] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center tabular-nums",
            sidebarCollapsed
              ? "orb:absolute orb:-top-1.5 orb:-right-2 orb:min-w-[16px] orb:h-[16px] orb:px-1"
              : "orb:min-w-[20px] orb:h-[20px] orb:px-1.5 orb:shrink-0",
          )}
        >
          {badgeCount > 99 ? "99+" : badgeCount}
        </span>
      ) : null;

    const btnHeight = compactMode
      ? depth > 0
        ? "orb:h-[32px] orb:pl-8 orb:pr-2.5 orb:gap-2"
        : "orb:h-[36px] orb:px-3 orb:gap-2.5"
      : depth > 0
        ? "orb:h-[38px] orb:pl-9 orb:pr-3 orb:gap-2.5"
        : "orb:h-[46px] orb:px-2.5 orb:gap-2";

    const splitToggle = hasChildren && !sidebarCollapsed && hasOwnRoute;

    const btn = (
      <div
        key={`${keyPrefix}${item.id}`}
        className={cn(
          "orb:group orb:relative orb:flex orb:items-center",
          !sidebarCollapsed &&
            cn(
              "orb:w-full orb:rounded-[14px] orb:transition-[background-color,color] orb:duration-[120ms] orb:ease-[var(--ease)]",
              isActive
                ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                : "orb:bg-transparent orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
            ),
        )}
      >
        <button
          type="button"
          data-orb-nav-btn="true"
          title={sidebarCollapsed ? item.label : undefined}
          onClick={() => {
            if (hasChildren && sidebarCollapsed) {

              return;
            }
            if (hasChildren && !hasOwnRoute) {
              onToggleExpand(item.id);
              return;
            }
            if (hasOwnRoute) {
              onSelect(item);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" && hasChildren && !sidebarCollapsed && !isExpanded) {
              e.preventDefault();
              onToggleExpand(item.id);
            } else if (e.key === "ArrowLeft" && hasChildren && !sidebarCollapsed && isExpanded) {
              e.preventDefault();
              onToggleExpand(item.id);
            }
          }}
          aria-current={isActive ? "page" : undefined}
          aria-expanded={
            hasChildren && !splitToggle
              ? sidebarCollapsed
                ? popoverState?.item.id === item.id
                : isExpanded
              : undefined
          }
          aria-label={sidebarCollapsed ? item.label : undefined}
          className={cn(
            "orb:relative orb:flex orb:items-center orb:text-left orb:cursor-pointer orb:min-w-0",
            sidebarCollapsed
              ? cn(
                  "orb:w-[52px] orb:h-[52px] orb:mx-auto orb:justify-center orb:rounded-[16px] orb:transition-[background-color,color] orb:duration-[120ms]",
                  isActive
                    ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                    : "orb:bg-transparent orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
                )
              : cn("orb:flex-1 orb:rounded-[14px]", btnHeight),
          )}
        >
          <span className="orb:relative orb:inline-flex orb:items-center orb:justify-center orb:shrink-0">
            <Icon
              className={cn(
                "orb:shrink-0",
                compactMode
                  ? depth > 0
                    ? "orb:w-[16px] orb:h-[16px]"
                    : "orb:w-[18px] orb:h-[18px]"
                  : depth > 0
                    ? "orb:w-[18px] orb:h-[18px]"
                    : "orb:w-[22px] orb:h-[22px]",
              )}
              strokeWidth={1.85}
              aria-hidden="true"
            />
            {sidebarCollapsed && badge}
          </span>
          {!sidebarCollapsed && (
            <span
              className={cn(
                "orb:truncate orb:flex-1 orb:leading-[20px] orb:font-medium",
                depth > 0 || compactMode ? "orb:text-[13px]" : "orb:text-[14px]",
              )}
            >
              {item.label}
            </span>
          )}
          {!sidebarCollapsed && badge}
          {!sidebarCollapsed && hasChildren && !splitToggle && (
            isExpanded ? (
              <ChevronDown className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronRight className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
            )
          )}
        </button>
        {splitToggle && (
          <button
            type="button"
            aria-label={isExpanded ? `Свернуть ${item.label}` : `Раскрыть ${item.label}`}
            aria-expanded={isExpanded}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(item.id);
            }}
            className="orb:mr-1 orb:w-7 orb:h-8 orb:rounded-[10px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--muted)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)] orb:transition-colors orb:cursor-pointer orb:shrink-0"
          >
            {isExpanded ? (
              <ChevronDown className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronRight className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    );

    const node = hasChildren && sidebarCollapsed ? (
      <Popover key={`${keyPrefix}${item.id}`} open={popoverState?.item.id === item.id}
        onOpenChange={open => setPopoverState(open ? { item } : null)} trigger={btn.props.children[0]} side="right" align="start" showArrow className="orb:w-[220px] orb:p-2">
        <div role="menu" aria-label={item.label} onKeyDown={event => {
          const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
          const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
          const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : event.key === "ArrowDown" ? (index + 1) % buttons.length : event.key === "ArrowUp" ? (index - 1 + buttons.length) % buttons.length : null;
          if (next !== null) { event.preventDefault(); buttons[next]?.focus(); }
        }}>{renderPopoverChildren(item.children ?? [])}</div>
      </Popover>
    ) : sidebarCollapsed ? <Tooltip key={`${keyPrefix}${item.id}`} content={item.label} side="right">{btn}</Tooltip> : btn;

    if (!hasChildren || sidebarCollapsed || !isExpanded) {
      return node;
    }

    return (
      <div key={`${keyPrefix}${item.id}`} className="orb:flex orb:flex-col orb:gap-0.5">
        {node}
        <div className="orb:flex orb:flex-col orb:gap-0.5">
          {item.children!.map((child) => renderItem(child, depth + 1, keyPrefix))}
        </div>
      </div>
    );
  };

  const renderGroupedMainItems = () => {
    const nodes: ReactNode[] = [];
    let lastGroup: string | undefined;

    for (let i = 0; i < mainItems.length; i += 1) {
      const item = mainItems[i];
      if (!item) continue;
      if (showNavigationGroupLabels && item.group && item.group !== lastGroup) {
        if (sidebarCollapsed) {
          if (i > 0) {
            nodes.push(<div key={`sep-${item.group}-${i}`} className="orb:h-px orb:w-8 orb:mx-auto orb:bg-[var(--divider)] orb:my-0.5" aria-hidden="true" />);
          }
        } else {
          nodes.push(
            <div
              key={`grp-${item.group}-${i}`}
              className={cn(
                "orb:px-3.5 orb:text-[11px] orb:leading-[16px] orb:font-semibold orb:uppercase orb:tracking-[0.06em] orb:text-[var(--muted)]",
                i > 0 ? "orb:pt-2.5 orb:pb-1" : "orb:pb-1",
              )}
            >
              {item.group}
            </div>,
          );
        }
        lastGroup = item.group;
      } else if (!item.group && lastGroup) {
        lastGroup = undefined;
      }
      nodes.push(renderItem(item));
    }

    return nodes;
  };

  return (
    <aside
      className={cn(
        "orb:hidden orb:md:flex orb:md:flex-col orb:fixed orb:left-[18px] orb:top-[18px] orb:bottom-[18px] orb:z-[var(--z-shell)] orb:rounded-[28px] glass orb:transition-[width] orb:duration-[240ms] orb:ease-[var(--ease)] orb:[@media(max-height:540px)]:overflow-y-auto orb-scrollbar",
        compactMode ? "orb:py-3" : "orb:py-4",
        sidebarCollapsed ? "orb:w-[82px]" : "orb:w-[256px]",
      )}
      aria-label="Основная навигация"
    >
      <div className={cn("orb:pb-2 orb:shrink-0", sidebarCollapsed ? "orb:px-2" : "orb:px-3")}>
        <ServiceSwitcher
          items={serviceSwitcherItems}
          isLoading={serviceSwitcherLoading}
          isError={serviceSwitcherError}
          onRefresh={onRefreshServices}
          currentServiceUrl={currentServiceUrl}
          appName={appName}
          appLogo={appLogo}
          collapsed={sidebarCollapsed}
          side="right"
          align="start"
        />
      </div>

      <nav
        ref={navRef}
        onKeyDown={handleNavKeyDown}
        className={cn(
          "orb:flex orb:flex-col orb:flex-1 orb:min-h-0 orb:overflow-y-auto orb:overflow-x-hidden orb-scrollbar orb:[@media(max-height:540px)]:flex-none orb:[@media(max-height:540px)]:overflow-visible",
          sidebarCollapsed
            ? "orb:gap-[14px] orb:px-2"
            : compactMode
              ? "orb:gap-0.5 orb:px-2.5"
              : "orb:gap-1.5 orb:px-3",
        )}
      >
        {renderGroupedMainItems()}
      </nav>


      <div
        className={cn(
          "orb:pt-3 orb:border-t orb:border-[var(--divider)] orb:flex orb:flex-col orb:gap-1.5 orb:shrink-0",
          sidebarCollapsed ? "orb:px-2" : "orb:px-3",
        )}
      >
        {sidebarCollapsed ? (
          <Tooltip content={`Поиск · ${isMac ? "⌘ K" : "Ctrl+K"}`} side="right">
            <button
              type="button"
              aria-label={`Поиск · ${isMac ? "⌘ K" : "Ctrl+K"}`}
              onClick={openSearch}
              className="orb:w-[52px] orb:h-[44px] orb:mx-auto orb:flex orb:items-center orb:justify-center orb:rounded-[14px] orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer"
            >
              <Search className="orb:w-[18px] orb:h-[18px]" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            aria-label={`Поиск · ${isMac ? "⌘ K" : "Ctrl+K"}`}
            onClick={openSearch}
            className="orb:w-full orb:h-[44px] orb:px-3 orb:gap-2.5 orb:rounded-[14px] orb:flex orb:items-center orb:justify-between orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer"
          >
            <span className="orb:inline-flex orb:items-center orb:gap-2.5 orb:min-w-0">
              <Search className="orb:w-[18px] orb:h-[18px] orb:shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:truncate">
                Поиск
              </span>
            </span>
            <kbd className="orb:inline-flex orb:items-center orb:px-[5px] orb:py-[2px] orb:text-[11px] orb:leading-[14px] orb:font-medium orb:text-[var(--muted)] orb:border orb:border-[var(--border)] orb:rounded-[5px] orb:shrink-0">
              {isMac ? "⌘ K" : "Ctrl+K"}
            </kbd>
          </button>
        )}

        <UserProfile
          userName={userName}
          roleLabel={roleLabel}
          avatarUrl={avatarUrl}
          onLogout={onLogout ?? (() => {})}
          onEditProfile={onEditProfile}
          serviceStatus={serviceStatus}
          collapsed={sidebarCollapsed}
          side="right"
          align="end"
        />

        {customBottomItems.map((item) => renderItem(item))}
        {settingsItem && renderItem(settingsItem)}

        {sidebarCollapsed ? (
          <Tooltip content="Развернуть меню" side="right">
            <button
              type="button"
              onClick={() => onSidebarCollapsedChange(false)}
              aria-label="Развернуть меню"
              className="orb:flex orb:items-center orb:text-[var(--muted)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer orb:w-[52px] orb:h-[44px] orb:mx-auto orb:justify-center orb:rounded-[14px]"
            >
              <PanelLeftOpen className="orb:w-[18px] orb:h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={() => onSidebarCollapsedChange(true)}
            aria-label="Свернуть меню"
            className="orb:flex orb:items-center orb:text-[var(--muted)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer orb:h-[44px] orb:px-3.5 orb:gap-3 orb:rounded-[14px] orb:text-[13px] orb:font-medium"
          >
            <PanelLeftClose className="orb:w-[18px] orb:h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            <span>Свернуть</span>
          </button>
        )}
      </div>
    </aside>
  );
}

function OrbitMobileNav({
  appName,
  appLogo,
  nav,
  currentPath,
  onSelect,
  serviceSwitcherItems,
  serviceSwitcherLoading,
  serviceSwitcherError,
  onRefreshServices,
  currentServiceUrl,
  serviceStatus,
  userName,
  roleLabel,
  avatarUrl,
  onLogout,
  onEditProfile,
  hidden,
}: {
  appName: string;
  appLogo?: ReactNode;
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  serviceSwitcherItems?: readonly PublicServiceMenuItem[];
  serviceSwitcherLoading?: boolean;
  serviceSwitcherError?: boolean;
  onRefreshServices?: () => void;
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
  userName: string;
  roleLabel: string;
  avatarUrl?: string | null;
  onLogout?: () => void;
  onEditProfile?: () => void;
  hidden: boolean;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const { openSearch } = useGlobalSearch();
  const activeId = findMostSpecificActiveItem(nav.allItems, currentPath.split(/[?#]/)[0] || "/")?.id;
  const statusSummary = serviceStatus ? resolveServiceStatusSummary(serviceStatus) : null;
  const statusIndicatorClass =
    statusSummary?.indicatorTone === "error"
      ? "orb:bg-[var(--danger)]"
      : statusSummary?.indicatorTone === "warning"
        ? "orb:bg-[var(--warning)]"
        : statusSummary?.indicatorTone === "unknown"
          ? "orb:bg-[var(--muted)]"
          : null;

  if (hidden) return null;

  const dockItems = nav.mainItems.slice(0, 4);
  const flattenOverflow = (items: AppNavItem[], depth = 0): { item: AppNavItem; depth: number }[] =>
    items.flatMap((item) => [
      { item, depth },
      ...(item.children?.length ? flattenOverflow(item.children, depth + 1) : []),
    ]);
  const overflowItems = [
    ...flattenOverflow(nav.mainItems.slice(4)),
    ...flattenOverflow(nav.customBottomItems),
    ...(nav.settingsItem ? [{ item: nav.settingsItem, depth: 0 }] : []),
  ];
  const overflowBadge = overflowItems.reduce((sum, entry) => sum + (entry.item.badge ?? 0), 0);
  const isMoreActive =
    overflowItems.some((entry) => entry.item.id === activeId) ||
    dockItems.some((item) => hasActiveDescendant(item, currentPath));


  return (
    <>
      <nav
        className="orb:md:hidden orb:fixed orb:bottom-[calc(8px+env(safe-area-inset-bottom,0px))] orb:inset-x-2 orb:min-[390px]:inset-x-[12px] orb:z-[var(--z-shell)] orb:min-h-[64px] orb:py-1 orb:rounded-[28px] orb-dock orb:px-1 orb:min-[375px]:px-[6px] orb:flex orb:items-center"
        aria-label="Мобильная навигация"
      >
        <div
          className="orb:grid orb:w-full orb:h-full orb:items-center"
          style={{ gridTemplateColumns: `repeat(${dockItems.length + 1}, minmax(0, 1fr))` }}
        >
          {dockItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-0.5 orb:min-w-0 orb:min-h-[48px] orb:rounded-[16px] orb:px-0.5 orb:text-[10px] orb:leading-[12px] orb:font-medium orb:transition-colors orb:cursor-pointer",
                  active
                    ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                    : "orb:text-[var(--secondary)]",
                )}
              >
                <Icon className="orb:w-[21px] orb:h-[21px] orb:shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span className="orb:max-w-full orb:text-center orb:line-clamp-2 orb:break-words">{item.mobileLabel ?? item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Ещё"
            aria-expanded={moreOpen}
            className={cn(
              "orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-0.5 orb:min-w-0 orb:min-h-[48px] orb:rounded-[16px] orb:px-1 orb:text-[10px] orb:leading-[14px] orb:font-medium orb:transition-colors orb:cursor-pointer",
              isMoreActive || moreOpen
                ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                : "orb:text-[var(--secondary)]",
            )}
          >
            <span className="orb:relative orb:inline-flex orb:items-center orb:justify-center">
              <MoreHorizontal className="orb:w-[21px] orb:h-[21px]" strokeWidth={1.8} aria-hidden="true" />
              {overflowBadge > 0 && (
                <span
                  aria-label={`Уведомлений: ${overflowBadge}`}
                  className="orb:absolute orb:-top-1.5 orb:-right-2 orb:min-w-[16px] orb:h-[16px] orb:px-1 orb:rounded-full orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:text-[10px] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center tabular-nums"
                >
                  {overflowBadge > 99 ? "99+" : overflowBadge}
                </span>
              )}
              {overflowBadge === 0 && statusIndicatorClass && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "orb:absolute orb:-top-0.5 orb:-right-1 orb:w-2 orb:h-2 orb:rounded-full",
                    statusIndicatorClass,
                  )}
                />
              )}
            </span>
            <span className="orb:truncate orb:max-w-full">Ещё</span>
          </button>
        </div>
      </nav>

      <BottomSheet open={moreOpen} onOpenChange={setMoreOpen} title="Меню и профиль">
        <div className="orb:space-y-4">
          <div className="orb:flex orb:items-center orb:gap-2">
            <div className="orb:flex-1 orb:min-w-0">
              <ServiceSwitcher
                items={serviceSwitcherItems}
                isLoading={serviceSwitcherLoading}
                isError={serviceSwitcherError}
                onRefresh={onRefreshServices}
                currentServiceUrl={currentServiceUrl}
                appName={appName}
                appLogo={appLogo}
              />
            </div>
            <button
              type="button"
              aria-label="Поиск"
              onClick={() => {
                setMoreOpen(false);
                openSearch();
              }}
              className="orb:min-h-[44px] orb:px-3 orb:rounded-[12px] orb:bg-[var(--input)] orb:text-[var(--text)] orb:inline-flex orb:items-center orb:gap-2 orb:text-[14px] orb:font-medium orb:cursor-pointer orb:shrink-0"
            >
              <Search className="orb:w-[18px] orb:h-[18px]" strokeWidth={1.75} aria-hidden="true" />
              <span>Поиск</span>
            </button>
          </div>
          <div className="orb:h-px orb:bg-[var(--divider)]" />
          {overflowItems.length > 0 && (
            <>
              <div className="orb:space-y-1">
                {overflowItems.map(({ item, depth }) => {
                  const Icon = item.icon;
                  const badgeCount = item.badge ?? 0;
                  const active = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        setMoreOpen(false);
                        onSelect(item);
                      }}
                      style={depth > 0 ? { paddingLeft: `${12 + depth * 20}px` } : undefined}
                      className={cn(
                        "orb:w-full orb:min-h-[48px] orb:px-3 orb:rounded-[12px] orb:flex orb:items-center orb:gap-3 orb:text-[14px] orb:font-medium orb:transition-colors orb:cursor-pointer",
                        active
                          ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                          : "orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
                      )}
                    >
                      <Icon className="orb:w-5 orb:h-5 orb:text-[var(--secondary)]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="orb:flex-1 orb:text-left">{item.label}</span>
                      {badgeCount > 0 && (
                        <span className="orb:min-w-[22px] orb:h-[22px] orb:px-1.5 orb:rounded-full orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:text-[11px] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center tabular-nums">
                          {badgeCount > 99 ? "99+" : badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="orb:h-px orb:bg-[var(--divider)]" />
            </>
          )}

          <ProfileMenuContent userName={userName} roleLabel={roleLabel} avatarUrl={avatarUrl} serviceStatus={serviceStatus} onEditProfile={onEditProfile} onClose={() => setMoreOpen(false)} onLogout={() => { setMoreOpen(false); onLogout?.(); }} />
        </div>
      </BottomSheet>
    </>
  );
}

function AppShellFrame({
  appName,
  appLogo,
  nav,
  currentPath,
  onSelectNav,
  expandedIds,
  onToggleExpand,
  layoutMode = "default",
  serviceSwitcherItems,
  serviceSwitcherLoading,
  serviceSwitcherError,
  onRefreshServices,
  currentServiceUrl,
  serviceStatus,
  userName,
  roleLabel,
  avatarUrl,
  onLogout,
  onEditProfile,
  sidebarCollapsed,
  showNavigationGroupLabels,
  onSidebarCollapsedChange,
  compactMode,
  autoExpandActiveGroup,
  contextRail,
  contextRailTitle,
  contextRailCollapsible = true,
  contextRailCollapsed = false,
  onContextRailCollapsedChange,
  contextRailCompactStrip,
  contextRailWidth,
  contextRailSurface = "panel",
  contextRailMobileMode = "bottom-sheet",
  contextRailMobileOpen = false,
  onContextRailMobileOpenChange,
  children,
}: {
  appName: string;
  appLogo?: ReactNode;
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelectNav: (item: AppNavItem) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  layoutMode?: "default" | "wide" | "fullscreen" | "shell-less";
  serviceSwitcherUrl?: string;
  serviceSwitcherItems?: readonly PublicServiceMenuItem[];
  serviceSwitcherLoading?: boolean;
  serviceSwitcherError?: boolean;
  onRefreshServices?: () => void;
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
  headerActions?: ReactNode;
  userName: string;
  roleLabel: string;
  avatarUrl?: string | null;
  onLogout?: () => void;
  onEditProfile?: () => void;
  showNavigationGroupLabels?: boolean;
  sidebarCollapsed: boolean;
  onSidebarCollapsedChange: (collapsed: boolean) => void;
  compactMode?: boolean;
  autoExpandActiveGroup?: boolean;
  contextRail?: ReactNode;
  contextRailTitle?: string;
  contextRailCollapsible?: boolean;
  contextRailCollapsed?: boolean;
  onContextRailCollapsedChange?: (collapsed: boolean) => void;
  contextRailCompactStrip?: ReactNode;
  contextRailWidth?: number;
  contextRailSurface?: ContextRailSurface;
  contextRailMobileMode?: ContextRailMobileMode;
  contextRailMobileOpen?: boolean;
  onContextRailMobileOpenChange?: (open: boolean) => void;
  children: ReactNode;
}) {
  const { isMobileOverlayOpen } = useGlobalSearch();

  if (layoutMode === "shell-less") {
    return (
      <div className="orb:min-h-[100dvh] orb:w-full orb:overflow-x-clip orb-canvas orb:text-[var(--text)]">
        {children}
      </div>
    );
  }

  return (
    <div className="orb:min-h-[100dvh] orb:w-full orb:overflow-x-clip orb-canvas orb:text-[var(--text)]">
      <OrbitSidebar
        appName={appName}
        appLogo={appLogo}
        nav={nav}
        currentPath={currentPath}
        onSelect={onSelectNav}
        expandedIds={expandedIds}
        onToggleExpand={onToggleExpand}
        serviceSwitcherItems={serviceSwitcherItems}
        serviceSwitcherLoading={serviceSwitcherLoading}
        serviceSwitcherError={serviceSwitcherError}
        onRefreshServices={onRefreshServices}
        currentServiceUrl={currentServiceUrl}
        serviceStatus={serviceStatus}
        userName={userName}
        roleLabel={roleLabel}
        avatarUrl={avatarUrl}
        onLogout={onLogout}
        onEditProfile={onEditProfile}
        showNavigationGroupLabels={showNavigationGroupLabels}
        sidebarCollapsed={sidebarCollapsed}
        onSidebarCollapsedChange={onSidebarCollapsedChange}
        compactMode={compactMode}
        autoExpandActiveGroup={autoExpandActiveGroup}
      />

      <div
        className={cn(
          "orb:min-h-[100dvh] orb:flex orb:flex-col orb:transition-[padding-left] orb:duration-[240ms] orb:ease-[var(--ease)]",
          sidebarCollapsed ? "orb:md:pl-[118px]" : "orb:md:pl-[290px]",
        )}
      >
        <main className="orb:flex-1 orb:flex orb:flex-col orb:w-full orb:min-w-0 orb:pb-[calc(88px+env(safe-area-inset-bottom,0px))] orb:md:pb-8">
          <div
            className={cn(
              "orb:flex-1 orb:flex orb:flex-col orb:w-full orb:mx-auto orb:min-w-0",
              layoutMode === "fullscreen"
                ? "orb:max-w-none orb:px-0 orb:pt-0"
                : layoutMode === "wide"
                  ? "orb:max-w-none orb:px-3 orb:min-[375px]:px-4 orb:md:px-[var(--page-padding-inline)] orb:pt-[calc(12px+env(safe-area-inset-top,0px))] orb:md:pt-6"
                  : "orb:max-w-[1360px] orb:px-3 orb:min-[375px]:px-4 orb:md:px-[var(--page-padding-inline)] orb:pt-[calc(12px+env(safe-area-inset-top,0px))] orb:md:pt-6",
            )}
          >
            {contextRail ? (
              <div
                className={cn(
                  "orb:flex orb:gap-6 orb:items-start orb:w-full orb:min-w-0",
                  contextRailMobileMode === "inline" && "orb:flex-col-reverse orb:lg:flex-row",
                )}
              >
                <div className="orb:flex-1 orb:min-w-0 orb:w-full">{children}</div>
                <ContextRail
                  title={contextRailTitle}
                  collapsible={contextRailCollapsible}
                  collapsed={contextRailCollapsed}
                  onCollapsedChange={onContextRailCollapsedChange}
                  compactStrip={contextRailCompactStrip}
                  width={contextRailWidth}
                  surface={contextRailSurface}
                  mobileMode={contextRailMobileMode}
                  mobileOpen={contextRailMobileOpen}
                  onMobileOpenChange={onContextRailMobileOpenChange}
                >
                  {contextRail}
                </ContextRail>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>

      <OrbitMobileNav
        appName={appName}
        appLogo={appLogo}
        nav={nav}
        currentPath={currentPath}
        onSelect={onSelectNav}
        serviceSwitcherItems={serviceSwitcherItems}
        serviceSwitcherLoading={serviceSwitcherLoading}
        serviceSwitcherError={serviceSwitcherError}
        onRefreshServices={onRefreshServices}
        currentServiceUrl={currentServiceUrl}
        serviceStatus={serviceStatus}
        userName={userName}
        roleLabel={roleLabel}
        avatarUrl={avatarUrl}
        onLogout={onLogout}
        onEditProfile={onEditProfile}
        hidden={isMobileOverlayOpen}
      />
    </div>
  );
}

export function AppShell({
  showNavigationGroupLabels = false,
  appName = "Application",
  appLogo,
  navigation = [],
  activePath,
  navigationPath,
  onNavigate,
  searchProvider,
  searchProviders,
  searchEntries = [],
  searchContext,
  serviceSwitcherUrl,
  serviceSwitcherItems,
  serviceSwitcherLoading,
  serviceSwitcherError,
  onRefreshServices,
  currentServiceUrl,
  serviceStatus,
  headerActions,
  user,
  onLogout,
  onEditProfile,
  settingsPath,
  settingsAccess = true,
  settingsLabel,
  settingsBadge,
  settingsKeywords,
  layoutMode = "default",
  expandedNavIds,
  onExpandedNavIdsChange,
  sidebarCollapsed: sidebarCollapsedProp,
  onSidebarCollapsedChange,
  compactMode = false,
  autoExpandActiveGroup = true,
  singleOpenGroup = false,
  preserveScroll = true,
  contextRail,
  contextRailTitle,
  contextRailCollapsible = true,
  contextRailCollapsed: contextRailCollapsedProp,
  defaultContextRailCollapsed = false,
  onContextRailCollapsedChange,
  contextRailCompactStrip,
  contextRailWidth,
  contextRailSurface = "panel",
  contextRailMobileMode = "bottom-sheet",
  defaultContextRailMobileOpen = false,
  children,
}: AppShellProps) {
  const [internalRailCollapsed, setInternalRailCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("orbitui:context-rail-collapsed");
        if (stored === "true" || stored === "false") return stored === "true";
      } catch {
        // ignore storage errors
      }
    }
    return defaultContextRailCollapsed;
  });
  const [railMobileOpen, setRailMobileOpen] = useState(defaultContextRailMobileOpen);
  const resolvedRailCollapsed =
    contextRailCollapsedProp !== undefined ? contextRailCollapsedProp : internalRailCollapsed;
  const handleRailCollapsedChange = useCallback(
    (next: boolean) => {
      if (contextRailCollapsedProp === undefined) {
        setInternalRailCollapsed(next);
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem("orbitui:context-rail-collapsed", String(next));
          } catch {
            // ignore storage errors
          }
        }
      }
      onContextRailCollapsedChange?.(next);
    },
    [contextRailCollapsedProp, onContextRailCollapsedChange],
  );
  const {
    setThemeMode,
    sidebarCollapsed: themeSidebarCollapsed,
    setSidebarCollapsed: setThemeSidebarCollapsed,
  } = useTheme();
  const [isTabletWidth, setIsTabletWidth] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 768px) and (max-width: 1023px)").matches
      : false,
  );
  const [tabletOverride, setTabletOverride] = useState<boolean | null>(null);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1023px)");
    const onChange = () => {
      setIsTabletWidth(mq.matches);
      setTabletOverride(null);
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const userPreferredCollapsed = sidebarCollapsedProp ?? themeSidebarCollapsed;
  const resolvedSidebarCollapsed = isTabletWidth ? (tabletOverride ?? true) : userPreferredCollapsed;
  const handleSidebarCollapsedChange = (next: boolean) => {
    if (isTabletWidth) {
      setTabletOverride(next);
      return;
    }
    if (sidebarCollapsedProp === undefined) {
      setThemeSidebarCollapsed(next);
    }
    onSidebarCollapsedChange?.(next);
  };
  const nav = useMemo(
    () =>
      normalizeAppNavigation({
        navigation,
        settingsPath,
        settingsAccess,
        settingsLabel,
        settingsBadge,
        settingsKeywords,
      }),
    [navigation, settingsPath, settingsAccess, settingsLabel, settingsBadge, settingsKeywords],
  );
  const [internalPath, setInternalPath] = useState<string>(
    () => nav.allItems[0]?.to ?? nav.allItems[0]?.id ?? "/",
  );
  const [internalExpandedIds, setInternalExpandedIds] = useState<string[]>(() =>
    nav.allItems.filter((item) => item.defaultExpanded).map((item) => item.id),
  );
  const resolvedExpandedIds = useMemo(
    () => new Set(expandedNavIds ?? internalExpandedIds),
    [expandedNavIds, internalExpandedIds],
  );

  const toggleExpandNav = (id: string) => {
    const next = new Set(resolvedExpandedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      if (singleOpenGroup) {
        for (const top of nav.mainItems) {
          if (top.id !== id) next.delete(top.id);
        }
      }
      next.add(id);
    }
    const list = Array.from(next);
    if (expandedNavIds === undefined) {
      setInternalExpandedIds(list);
    }
    onExpandedNavIdsChange?.(list);
  };

  const currentPath = activePath ?? internalPath;
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const prevPathRef = useRef<string>(currentPath);

  const expandedControlRef = useRef({ expandedNavIds, resolvedExpandedIds, onExpandedNavIdsChange });
  useEffect(() => {
    expandedControlRef.current = { expandedNavIds, resolvedExpandedIds, onExpandedNavIdsChange };
  });
  const activeAncestorKey = autoExpandActiveGroup
    ? nav.allItems
        .filter((item) => item.children?.length && hasActiveDescendant(item, currentPath))
        .map((item) => item.id)
        .join("\0")
    : "";

  useEffect(() => {
    if (!activeAncestorKey) return;
    const {
      expandedNavIds: controlledExpandedIds,
      resolvedExpandedIds: currentExpandedIds,
      onExpandedNavIdsChange: notifyExpandedChange,
    } = expandedControlRef.current;
    const toExpand = activeAncestorKey.split("\0").filter((id) => !currentExpandedIds.has(id));
    if (toExpand.length > 0) {
      const next = Array.from(new Set([...currentExpandedIds, ...toExpand]));
      if (controlledExpandedIds === undefined) {
        setInternalExpandedIds(next);
      }
      notifyExpandedChange?.(next);
    }
  }, [activeAncestorKey]);

  useEffect(() => {
    if (!preserveScroll || typeof window === "undefined") return;
    if (prevPathRef.current !== currentPath) {
      scrollPositionsRef.current.set(prevPathRef.current, window.scrollY);
      prevPathRef.current = currentPath;
      const saved = scrollPositionsRef.current.get(currentPath) ?? 0;
      window.scrollTo?.({ top: saved });
    }
  }, [currentPath, preserveScroll]);
  const activeNav = findMostSpecificActiveItem(nav.allItems, currentPath);
  void activeNav;

  const handleSelectNav = useCallback(
    (item: AppNavItem) => {
      item.onClick?.();
      if (item.href) {
        window.open(item.href, "_blank", "noopener,noreferrer");
        return;
      }
      const target = item.to ?? item.id;
      if (activePath === undefined) {
        setInternalPath(target);
      }
      onNavigate?.(target, item);
    },
    [activePath, onNavigate],
  );

  const mergedProviders = useMemo(() => {
    const list: SearchProvider[] = [];
    if (searchProvider) {
      if (Array.isArray(searchProvider)) list.push(...searchProvider);
      else list.push(searchProvider);
    }
    if (searchProviders) list.push(...searchProviders);
    return list;
  }, [searchProvider, searchProviders]);

  const mergedEntries = useMemo<SearchEntry[]>(() => {
    const pageEntries: SearchEntry[] = nav.allItems.map((item) => {
      const Icon = item.icon;
      const target = item.to ?? item.id;
      return {
        id: `page:${item.id}`,
        title: item.label,
        subtitle: "Раздел",
        kind: "page",
        route: target,
        keywords: item.keywords ?? [],
        icon: <Icon className="orb:w-4 orb:h-4" strokeWidth={1.75} />,
        onSelect: () => handleSelectNav(item),
      };
    });

    const appearanceEntries: SearchEntry[] = [
      {
        id: "theme:light",
        title: "Светлая тема",
        subtitle: "Оформление",
        kind: "appearance",
        keywords: ["theme", "light", "светлая", "тема"],
        icon: <Sun className="orb:w-4 orb:h-4" strokeWidth={1.75} />,
        onSelect: () => setThemeMode("light"),
      },
      {
        id: "theme:dark",
        title: "Тёмная тема",
        subtitle: "Оформление",
        kind: "appearance",
        keywords: ["theme", "dark", "тёмная", "темная", "тема"],
        icon: <Moon className="orb:w-4 orb:h-4" strokeWidth={1.75} />,
        onSelect: () => setThemeMode("dark"),
      },
      {
        id: "theme:system",
        title: "Системная тема",
        subtitle: "Оформление",
        kind: "appearance",
        keywords: ["theme", "system", "авто", "системная", "тема"],
        icon: <Monitor className="orb:w-4 orb:h-4" strokeWidth={1.75} />,
        onSelect: () => setThemeMode("system"),
      },
    ];

    return [...pageEntries, ...searchEntries, ...appearanceEntries];
  }, [nav.allItems, searchEntries, setThemeMode, handleSelectNav]);

  return (
    <PageTitleContext.Provider value={null}><TooltipProvider>
      <OrbitNavigationContext.Provider value={onNavigate ? (to) => onNavigate(to) : null}>
        <GlobalSearchProvider
          entries={mergedEntries}
          providers={mergedProviders}
          accountKey={user?.accountKey}
          activeContext={searchContext}
          onNavigate={(route, external) => {
            if (external) {
              window.open(route, "_blank", "noopener,noreferrer");
            } else {
              if (activePath === undefined) {
                setInternalPath(route);
              }
              onNavigate?.(route);
            }
          }}
        >
          <AppShellFrame
            showNavigationGroupLabels={showNavigationGroupLabels}
            appName={appName}
            appLogo={appLogo}
            nav={nav}
            currentPath={navigationPath ?? currentPath}
            onSelectNav={handleSelectNav}
            expandedIds={resolvedExpandedIds}
            onToggleExpand={toggleExpandNav}
            layoutMode={layoutMode}
            serviceSwitcherUrl={serviceSwitcherUrl}
            serviceSwitcherItems={serviceSwitcherItems}
            serviceSwitcherLoading={serviceSwitcherLoading}
            serviceSwitcherError={serviceSwitcherError}
            onRefreshServices={onRefreshServices}
            currentServiceUrl={currentServiceUrl}
            serviceStatus={serviceStatus}
            headerActions={headerActions}
            userName={user?.name ?? "Профиль"}
            roleLabel={user?.roleLabel ?? "Учётная запись"}
            avatarUrl={user?.avatarUrl}
            onLogout={onLogout}
            onEditProfile={onEditProfile}
            sidebarCollapsed={resolvedSidebarCollapsed}
            onSidebarCollapsedChange={handleSidebarCollapsedChange}
            compactMode={compactMode}
            autoExpandActiveGroup={autoExpandActiveGroup}
            contextRail={contextRail}
            contextRailTitle={contextRailTitle}
            contextRailCollapsible={contextRailCollapsible}
            contextRailCollapsed={resolvedRailCollapsed}
            onContextRailCollapsedChange={handleRailCollapsedChange}
            contextRailCompactStrip={contextRailCompactStrip}
            contextRailWidth={contextRailWidth}
            contextRailSurface={contextRailSurface}
            contextRailMobileMode={contextRailMobileMode}
            contextRailMobileOpen={railMobileOpen}
            onContextRailMobileOpenChange={setRailMobileOpen}
          >
            {children}
          </AppShellFrame>
        </GlobalSearchProvider>
      </OrbitNavigationContext.Provider>
    </TooltipProvider></PageTitleContext.Provider>
  );
}
