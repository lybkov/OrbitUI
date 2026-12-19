import {
  ChevronDown,
  ChevronRight,
  LogOut,
  LucideIcon,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Search,
  Settings,
  Star,
  Sun,
} from "lucide-react";
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { OrbitNavigationContext } from "../lib/navigation";
import { ThemeMode, useOptionalTheme, useTheme } from "../theme/ThemeProvider";
import {
  GlobalSearchProvider,
  SearchEntry,
  SearchProvider,
  useGlobalSearch,
} from "./GlobalSearch";
import { BottomSheet } from "./Modal";
import { Avatar } from "./Avatar";
import { UserProfile } from "./UserProfile";
import { ServiceState, ServiceStatus, ServiceStatusProps } from "./ServiceStatus";
import { DEFAULT_SERVICE_MENU_API_URL, ServiceSwitcher } from "./ServiceSwitcher";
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
  onNavigate?: (to: string, item?: AppNavItem) => void;
  searchProvider?: SearchProvider | SearchProvider[];
  searchProviders?: SearchProvider[];
  searchEntries?: SearchEntry[];
  searchContext?: string;
  serviceSwitcherUrl?: string;
  /**
   * @deprecated Since 0.13.0 ServiceSwitcher is a mandatory AppShell element.
   * The value is ignored; remove the prop. Planned removal: next major version.
   */
  showServiceSwitcher?: boolean;
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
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
  favoriteNavIds?: string[];
  onToggleFavorite?: (id: string) => void;
  preserveScroll?: boolean;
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

function HeaderRightActions({
  appName,
  serviceStatus,
  headerActions,
}: {
  appName: string;
  serviceStatus?: AppShellServiceStatus;
  headerActions?: ReactNode;
}) {
  const { openSearch } = useGlobalSearch();
  const isMac =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="orb:flex orb:items-center orb:gap-2 orb:md:gap-3 orb:shrink-0">
      {headerActions}

      {serviceStatus && (
        <ServiceStatus
          {...serviceStatus}
          state={serviceStatus.state}
          serviceName={serviceStatus.serviceName ?? appName}
          detail={serviceStatus.detail}
          pendingCount={serviceStatus.pendingCount}
        />
      )}

      <Tooltip content={`Поиск · ${isMac ? "⌘ K" : "Ctrl+K"}`}>
        <button
          type="button"
          aria-label={`Поиск · ${isMac ? "⌘ K" : "Ctrl+K"}`}
          onClick={openSearch}
          className="orb:w-[44px] orb:h-[44px] orb:md:w-[164px] orb:md:h-[var(--button-h)] orb:rounded-full orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:text-[var(--secondary)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:active:scale-[0.98] orb:transition-[background-color,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:inline-flex orb:items-center orb:justify-center orb:md:justify-between orb:px-0 orb:md:px-3 orb:gap-2 orb:cursor-pointer orb:shrink-0"
        >
          <span className="orb:inline-flex orb:items-center orb:gap-2 orb:min-w-0">
            <Search className="orb:w-[18px] orb:h-[18px] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="orb:hidden orb:md:inline orb:text-[14px] orb:leading-[20px] orb:font-medium orb:truncate">
              Поиск
            </span>
          </span>
          <kbd className="orb:hidden orb:md:inline-flex orb:items-center orb:px-[5px] orb:py-[2px] orb:text-[11px] orb:leading-[14px] orb:font-medium orb:text-[var(--muted)] orb:border orb:border-[var(--border)] orb:rounded-[5px] orb:shrink-0">
            {isMac ? "⌘ K" : "Ctrl+K"}
          </kbd>
        </button>
      </Tooltip>
    </div>
  );
}

function OrbitSidebar({
  nav,
  currentPath,
  onSelect,
  expandedIds,
  onToggleExpand,
  userName,
  roleLabel,
  avatarUrl,
  onLogout,
  onEditProfile,
  sidebarCollapsed,
  showNavigationGroupLabels,
  onSidebarCollapsedChange,
  compactMode = false,
  favoriteNavIds = [],
  onToggleFavorite,
}: {
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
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
  favoriteNavIds?: string[];
  onToggleFavorite?: (id: string) => void;
}) {
  const { mainItems, customBottomItems, settingsItem, allItems } = nav;
  const [popoverState, setPopoverState] = useState<{ item: AppNavItem; top: number; left: number } | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sidebarCollapsed) setPopoverState(null);
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!popoverState) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (popoverRef.current?.contains(target)) return;
      setPopoverState(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopoverState(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [popoverState]);

  const favoriteSet = useMemo(() => new Set(favoriteNavIds), [favoriteNavIds]);
  const favoriteItems = useMemo(
    () => (favoriteNavIds.length ? allItems.filter((item) => favoriteSet.has(item.id) && !item.children?.length) : []),
    [allItems, favoriteNavIds.length, favoriteSet],
  );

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
      const active = isNavItemActive(child, currentPath);
      return (
        <div key={child.id} className="orb:flex orb:flex-col orb:gap-0.5">
          <button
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
    const isActive = isNavItemActive(item, currentPath) || (sidebarCollapsed && hasActiveDescendant(item, currentPath));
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
          title={item.label}
          onClick={(e) => {
            if (hasChildren && sidebarCollapsed) {
              const rect = e.currentTarget.getBoundingClientRect();
              setPopoverState((prev) =>
                prev?.item.id === item.id ? null : { item, top: rect.top, left: rect.right + 12 },
              );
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
          aria-current={isNavItemActive(item, currentPath) ? "page" : undefined}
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
            className="orb:mr-1 orb:w-7 orb:h-8 orb:rounded-[10px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--muted)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent)] orb:transition-colors orb:cursor-pointer orb:shrink-0"
          >
            {isExpanded ? (
              <ChevronDown className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronRight className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        )}
        {!sidebarCollapsed && !hasChildren && onToggleFavorite && item.id !== "settings" && (
          <button
            type="button"
            aria-label={favoriteSet.has(item.id) ? `Убрать ${item.label} из избранного` : `Добавить ${item.label} в избранное`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            className={cn(
              "orb:ml-1 orb:p-1 orb:rounded-md orb:transition-opacity orb:cursor-pointer orb:shrink-0",
              favoriteSet.has(item.id)
                ? "orb:opacity-100 orb:text-[var(--accent-ink)]"
                : "orb:opacity-0 orb:group-hover:opacity-100 orb:focus:opacity-100 orb:text-[var(--muted)] orb:hover:text-[var(--text)]",
            )}
          >
            <Star className="orb:w-3.5 orb:h-3.5" fill={favoriteSet.has(item.id) ? "currentColor" : "none"} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    );

    const node = (
      <Tooltip key={`${keyPrefix}${item.id}`} content={item.label} side="right">
        {btn}
      </Tooltip>
    );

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
        "orb:hidden orb:md:flex orb:md:flex-col orb:fixed orb:left-[18px] orb:top-[104px] orb:bottom-[24px] orb:z-[var(--z-shell)] orb:rounded-[28px] glass orb:transition-[width] orb:duration-[240ms] orb:ease-[var(--ease)]",
        compactMode ? "orb:py-3" : "orb:py-4",
        sidebarCollapsed ? "orb:w-[82px]" : "orb:w-[256px]",
      )}
      aria-label="Основная навигация"
    >
      <nav
        ref={navRef}
        onKeyDown={handleNavKeyDown}
        className={cn(
          "orb:flex orb:flex-col orb:flex-1 orb:min-h-0 orb:overflow-y-auto orb:overflow-x-hidden orb-scrollbar",
          sidebarCollapsed
            ? "orb:gap-[14px] orb:px-2"
            : compactMode
              ? "orb:gap-0.5 orb:px-2.5"
              : "orb:gap-1.5 orb:px-3",
        )}
      >
        {!sidebarCollapsed && favoriteItems.length > 0 && (
          <div className="orb:flex orb:flex-col orb:gap-0.5 orb:pb-2 orb:mb-1 orb:border-b orb:border-[var(--divider)]">
            {favoriteItems.map((fav) => renderItem(fav, 0, "fav-"))}
          </div>
        )}
        {renderGroupedMainItems()}
      </nav>

      {sidebarCollapsed && popoverState && (
        <div
          ref={popoverRef}
          role="menu"
          aria-label={popoverState.item.label}
          style={{
            top: `${Math.min(popoverState.top, (typeof window !== "undefined" ? window.innerHeight : 800) - 240)}px`,
            left: `${popoverState.left}px`,
          }}
          className="orb:fixed orb:z-[calc(var(--z-shell)+10)] orb:w-[220px] orb:max-h-[320px] orb:overflow-y-auto orb-scrollbar orb:rounded-[20px] glass orb:p-2 orb:shadow-xl"
        >
          <div className="orb:px-3 orb:py-1.5 orb:text-[12px] orb:font-semibold orb:text-[var(--muted)] orb:truncate">
            {popoverState.item.label}
          </div>
          <div className="orb:flex orb:flex-col orb:gap-0.5">
            {renderPopoverChildren(popoverState.item.children ?? [])}
          </div>
        </div>
      )}

      <div
        className={cn(
          "orb:pt-3 orb:border-t orb:border-[var(--divider)] orb:flex orb:flex-col orb:gap-1.5 orb:shrink-0",
          sidebarCollapsed ? "orb:px-2" : "orb:px-3",
        )}
      >
        <UserProfile
          userName={userName}
          roleLabel={roleLabel}
          avatarUrl={avatarUrl}
          onLogout={onLogout ?? (() => {})}
          onEditProfile={onEditProfile}
          collapsed={sidebarCollapsed}
          side="right"
          align="end"
        />

        {customBottomItems.map((item) => renderItem(item))}
        {settingsItem && renderItem(settingsItem)}

        <Tooltip
          content={sidebarCollapsed ? "Развернуть меню" : "Свернуть меню"}
          side="right"
        >
          <button
            type="button"
            onClick={() => onSidebarCollapsedChange(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "Развернуть меню" : "Свернуть меню"}
            className={cn(
              "orb:flex orb:items-center orb:text-[var(--muted)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer",
              sidebarCollapsed
                ? "orb:w-[52px] orb:h-[44px] orb:mx-auto orb:justify-center orb:rounded-[14px]"
                : "orb:h-[44px] orb:px-3.5 orb:gap-3 orb:rounded-[14px] orb:text-[13px] orb:font-medium",
            )}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="orb:w-[18px] orb:h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="orb:w-[18px] orb:h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                <span>Свернуть</span>
              </>
            )}
          </button>
        </Tooltip>
      </div>
    </aside>
  );
}

function OrbitMobileNav({
  nav,
  currentPath,
  onSelect,
  userName,
  roleLabel,
  avatarUrl,
  onLogout,
  onEditProfile,
  hidden,
}: {
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  userName: string;
  roleLabel: string;
  avatarUrl?: string | null;
  onLogout?: () => void;
  onEditProfile?: () => void;
  hidden: boolean;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const themeCtx = useOptionalTheme();
  const theme = themeCtx?.theme ?? "system";
  const setThemeMode = themeCtx?.setThemeMode ?? (() => {});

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
    overflowItems.some((entry) => isNavItemActive(entry.item, currentPath)) ||
    dockItems.some((item) => hasActiveDescendant(item, currentPath));

  const themeOptions: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
    { id: "light", label: "Светлая", icon: Sun },
    { id: "dark", label: "Тёмная", icon: Moon },
    { id: "system", label: "Системная", icon: Monitor },
  ];

  return (
    <>
      <nav
        className="orb:md:hidden orb:fixed orb:bottom-[calc(8px+env(safe-area-inset-bottom,0px))] orb:inset-x-[12px] orb:z-[var(--z-shell)] orb:h-[64px] orb:rounded-[28px] orb-dock orb:px-[6px] orb:flex orb:items-center"
        aria-label="Мобильная навигация"
      >
        <div
          className="orb:grid orb:w-full orb:h-full orb:items-center"
          style={{ gridTemplateColumns: `repeat(${dockItems.length + 1}, minmax(0, 1fr))` }}
        >
          {dockItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item, currentPath);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-0.5 orb:min-w-0 orb:min-h-[48px] orb:rounded-[16px] orb:px-1 orb:text-[10px] orb:leading-[14px] orb:font-medium orb:transition-colors orb:cursor-pointer",
                  active
                    ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                    : "orb:text-[var(--secondary)]",
                )}
              >
                <Icon className="orb:w-[21px] orb:h-[21px]" strokeWidth={1.8} aria-hidden="true" />
                <span className="orb:truncate orb:max-w-full">{item.mobileLabel ?? item.label}</span>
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
            </span>
            <span className="orb:truncate orb:max-w-full">Ещё</span>
          </button>
        </div>
      </nav>

      <BottomSheet open={moreOpen} onOpenChange={setMoreOpen} title="Меню и профиль">
        <div className="orb:space-y-4">
          {overflowItems.length > 0 && (
            <>
              <div className="orb:space-y-1">
                {overflowItems.map(({ item, depth }) => {
                  const Icon = item.icon;
                  const badgeCount = item.badge ?? 0;
                  const active = isNavItemActive(item, currentPath);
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

          <div className="orb:flex orb:items-center orb:gap-3 orb:px-2">
            <Avatar name={userName} src={avatarUrl} size="md" />
            <div className="orb:min-w-0">
              <p className="orb:text-[14px] orb:font-semibold orb:text-[var(--text)] orb:truncate">{userName}</p>
              <p className="orb:text-[12px] orb:text-[var(--muted)] orb:truncate">{roleLabel}</p>
            </div>
          </div>

          {onEditProfile && (
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onEditProfile();
              }}
              className="orb:w-full orb:min-h-[48px] orb:px-3 orb:rounded-[12px] orb:flex orb:items-center orb:gap-3 orb:text-[14px] orb:font-medium orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
            >
              <Pencil className="orb:w-5 orb:h-5 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Редактировать профиль</span>
            </button>
          )}

          <div className="orb:space-y-2" role="radiogroup" aria-label="Выбор темы">
            <p className="orb:px-2 orb:text-[12px] orb:font-medium orb:text-[var(--muted)]">Оформление</p>
            <div className="orb:grid orb:grid-cols-3 orb:gap-2">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setThemeMode(opt.id)}
                    className={cn(
                      "orb:min-h-[44px] orb:px-2 orb:py-2 orb:rounded-[12px] orb:border orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-1 orb:text-center orb:transition-colors orb:cursor-pointer",
                      active
                        ? "orb:bg-[var(--accent-soft)] orb:border-[color-mix(in_srgb,var(--accent)_35%,transparent)] orb:text-[var(--accent-ink)] orb:font-medium"
                        : "orb:bg-[var(--input)] orb:border-[var(--border)] orb:text-[var(--text)] orb:hover:bg-[var(--raised)]",
                    )}
                  >
                    <Icon className="orb:w-4 orb:h-4 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="orb:text-[12px] orb:leading-[16px] orb:truncate orb:max-w-full">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {onLogout && (
            <>
              <div className="orb:h-px orb:bg-[var(--divider)]" />
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onLogout();
                }}
                className="orb:w-full orb:min-h-[48px] orb:px-3 orb:rounded-[12px] orb:flex orb:items-center orb:gap-3 orb:text-[14px] orb:font-medium orb:text-[var(--danger)] orb:hover:bg-[var(--icon-danger-bg)]/55 orb:transition-colors orb:cursor-pointer"
              >
                <LogOut className="orb:w-5 orb:h-5 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Выйти</span>
              </button>
            </>
          )}
        </div>
      </BottomSheet>
    </>
  );
}

function AppShellFrame({
  appName,
  appLogo,
  sectionTitle,
  nav,
  currentPath,
  onSelectNav,
  expandedIds,
  onToggleExpand,
  layoutMode = "default",
  serviceSwitcherUrl,
  currentServiceUrl,
  serviceStatus,
  headerActions,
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
  favoriteNavIds,
  onToggleFavorite,
  children,
}: {
  appName: string;
  appLogo?: ReactNode;
  sectionTitle: string;
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelectNav: (item: AppNavItem) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  layoutMode?: "default" | "wide" | "fullscreen" | "shell-less";
  serviceSwitcherUrl: string;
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
  favoriteNavIds?: string[];
  onToggleFavorite?: (id: string) => void;
  children: ReactNode;
}) {
  const { isMobileOverlayOpen } = useGlobalSearch();
  const homeItem = nav.mainItems[0] ?? nav.allItems[0];

  if (layoutMode === "shell-less") {
    return (
      <div className="orb:min-h-[100dvh] orb:w-full orb-canvas orb:text-[var(--text)]">
        {children}
      </div>
    );
  }

  const brandNode = (
    <span className="orb:inline-flex orb:items-center orb:gap-3">
      {appLogo}<span>{appName}</span>
    </span>
  );

  return (
    <div className="orb:min-h-[100dvh] orb:w-full orb-canvas orb:text-[var(--text)]">
      <header className="orb:hidden orb:md:flex orb:fixed orb:top-0 orb:inset-x-0 orb:z-[var(--z-shell)] orb:h-[80px] orb:px-6 orb:items-center orb:justify-between orb:gap-4 glass orb:border-x-0 orb:border-t-0">
        <div className="orb:flex orb:items-center orb:gap-4 orb:min-w-0">
          <div className="orb:flex orb:items-center orb:gap-1.5 orb:shrink-0">
            <button
              type="button"
              onClick={() => homeItem && onSelectNav(homeItem)}
              className="orb:text-[28px] orb:leading-[32px] orb:font-bold orb:tracking-tight orb:text-[var(--text)] orb:rounded-lg orb:px-2 orb:shrink-0 orb:cursor-pointer"
            >
              {brandNode}
            </button>
            <ServiceSwitcher
              apiUrl={serviceSwitcherUrl}
              currentServiceUrl={currentServiceUrl}
            />
          </div>
          <span className="orb:h-7 orb:w-px orb:bg-[var(--divider)] orb:shrink-0" aria-hidden="true" />
          <span
            className="orb:text-[16px] orb:leading-[24px] orb:font-medium orb:text-[var(--secondary)] orb:truncate"
            title={sectionTitle}
          >
            {sectionTitle}
          </span>
        </div>

        <HeaderRightActions
          appName={appName}
          serviceStatus={serviceStatus}
          headerActions={headerActions}
        />
      </header>

      <header
        aria-hidden={isMobileOverlayOpen || undefined}
        className="orb:md:hidden orb:sticky orb:top-0 orb:z-[var(--z-shell)] orb:h-[calc(56px+env(safe-area-inset-top,0px))] orb:pt-[env(safe-area-inset-top,0px)] orb:px-3 orb:flex orb:items-center orb:justify-between orb:gap-2 glass orb:border-x-0 orb:border-t-0"
      >
        <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
          <div className="orb:flex orb:items-center orb:gap-1 orb:shrink-0">
            <button
              type="button"
              onClick={() => homeItem && onSelectNav(homeItem)}
              className="orb:text-[24px] orb:leading-[28px] orb:font-bold orb:tracking-tight orb:text-[var(--text)] orb:rounded-lg orb:px-1 orb:min-h-[44px] orb:inline-flex orb:items-center orb:shrink-0 orb:cursor-pointer"
            >
              {brandNode}
            </button>
            <ServiceSwitcher
              apiUrl={serviceSwitcherUrl}
              currentServiceUrl={currentServiceUrl}
            />
          </div>
          {sectionTitle && (
            <span
              className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--secondary)] orb:truncate orb:border-l orb:border-[var(--divider)] orb:pl-2.5"
              title={sectionTitle}
            >
              {sectionTitle}
            </span>
          )}
        </div>

        <HeaderRightActions
          appName={appName}
          serviceStatus={serviceStatus}
          headerActions={headerActions}
        />
      </header>

      <OrbitSidebar
        nav={nav}
        currentPath={currentPath}
        onSelect={onSelectNav}
        expandedIds={expandedIds}
        onToggleExpand={onToggleExpand}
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
        favoriteNavIds={favoriteNavIds}
        onToggleFavorite={onToggleFavorite}
      />

      <div
        className={cn(
          "orb:min-h-[100dvh] orb:flex orb:flex-col orb:transition-[padding-left] orb:duration-[240ms] orb:ease-[var(--ease)]",
          sidebarCollapsed ? "orb:md:pl-[118px]" : "orb:md:pl-[290px]",
        )}
      >
        <main className="orb:flex-1 orb:flex orb:flex-col orb:w-full orb:min-w-0 orb:md:pt-[80px] orb:pb-[calc(88px+env(safe-area-inset-bottom,0px))] orb:md:pb-8">
          <div
            className={cn(
              "orb:flex-1 orb:flex orb:flex-col orb:w-full orb:mx-auto",
              layoutMode === "fullscreen"
                ? "orb:max-w-none orb:px-0 orb:pt-0"
                : layoutMode === "wide"
                  ? "orb:max-w-none orb:px-3 orb:min-[375px]:px-4 orb:md:px-[var(--page-padding-inline)] orb:pt-4 orb:md:pt-[var(--page-padding-top)]"
                  : "orb:max-w-[1360px] orb:px-3 orb:min-[375px]:px-4 orb:md:px-[var(--page-padding-inline)] orb:pt-4 orb:md:pt-[var(--page-padding-top)]",
            )}
          >
            {children}
          </div>
        </main>
      </div>

      <OrbitMobileNav
        nav={nav}
        currentPath={currentPath}
        onSelect={onSelectNav}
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
  pageTitle,
  navigation = [],
  activePath,
  onNavigate,
  searchProvider,
  searchProviders,
  searchEntries = [],
  searchContext,
  serviceSwitcherUrl = DEFAULT_SERVICE_MENU_API_URL,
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
  favoriteNavIds = [],
  onToggleFavorite,
  preserveScroll = true,
  children,
}: AppShellProps) {
  const {
    setThemeMode,
    sidebarCollapsed: themeSidebarCollapsed,
    setSidebarCollapsed: setThemeSidebarCollapsed,
  } = useTheme();
  const resolvedSidebarCollapsed = sidebarCollapsedProp ?? themeSidebarCollapsed;
  const handleSidebarCollapsedChange = (next: boolean) => {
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
  const sectionTitle = pageTitle ?? activeNav?.label ?? "Главная";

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
    <TooltipProvider>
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
            sectionTitle={sectionTitle}
            nav={nav}
            currentPath={currentPath}
            onSelectNav={handleSelectNav}
            expandedIds={resolvedExpandedIds}
            onToggleExpand={toggleExpandNav}
            layoutMode={layoutMode}
            serviceSwitcherUrl={serviceSwitcherUrl}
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
            favoriteNavIds={favoriteNavIds}
            onToggleFavorite={onToggleFavorite}
          >
            {children}
          </AppShellFrame>
        </GlobalSearchProvider>
      </OrbitNavigationContext.Provider>
    </TooltipProvider>
  );
}
