import {
  ChevronsUpDown,
  LogOut,
  LucideIcon,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { ReactNode, useMemo, useState } from "react";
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
import { ProfileMenu, getUserInitials } from "./ProfileMenu";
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
  keywords?: string[];
  onClick?: () => void;
}

export interface AppShellUser {
  name?: string;
  roleLabel?: string;
  accountKey?: string | null;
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
  settingsPath?: string;
  settingsAccess?: boolean;
  settingsLabel?: string;
  settingsBadge?: number;
  settingsKeywords?: string[];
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

  const allItems = [
    ...mainItems,
    ...customBottomItems,
    ...(settingsItem ? [settingsItem] : []),
  ];

  return { mainItems, customBottomItems, settingsItem, allItems };
}

function isNavItemActive(item: AppNavItem, currentPath: string): boolean {
  const target = item.to ?? item.id;
  if (target === "/" || target === "home") {
    return currentPath === "/" || currentPath === "home";
  }
  return currentPath === target || currentPath.startsWith(`${target}/`);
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
  userName,
  roleLabel,
  onLogout,
}: {
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  userName: string;
  roleLabel: string;
  onLogout?: () => void;
}) {
  const { sidebarCollapsed, setSidebarCollapsed } = useTheme();
  const { mainItems, customBottomItems, settingsItem } = nav;

  const renderItem = (item: AppNavItem) => {
    const Icon = item.icon;
    const isActive = isNavItemActive(item, currentPath);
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

    const btn = (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelect(item)}
        aria-current={isActive ? "page" : undefined}
        aria-label={sidebarCollapsed ? item.label : undefined}
        className={cn(
          "orb:relative orb:flex orb:items-center orb:text-left orb:transition-[background-color,color] orb:duration-[120ms] orb:ease-[var(--ease)] orb:cursor-pointer",
          sidebarCollapsed
            ? "orb:w-[52px] orb:h-[54px] orb:mx-auto orb:justify-center orb:rounded-[16px]"
            : "orb:w-full orb:h-[48px] orb:px-3.5 orb:gap-3 orb:rounded-[14px]",
          isActive
            ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
            : "orb:bg-transparent orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
        )}
      >
        <span className="orb:relative orb:inline-flex orb:items-center orb:justify-center orb:shrink-0">
          <Icon className="orb:w-[24px] orb:h-[24px] orb:shrink-0" strokeWidth={1.85} aria-hidden="true" />
          {sidebarCollapsed && badge}
        </span>
        {!sidebarCollapsed && (
          <span className="orb:truncate orb:flex-1 orb:text-[14px] orb:leading-[20px] orb:font-medium">
            {item.label}
          </span>
        )}
        {!sidebarCollapsed && badge}
      </button>
    );

    return sidebarCollapsed ? (
      <Tooltip key={item.id} content={item.label} side="right">
        {btn}
      </Tooltip>
    ) : (
      btn
    );
  };

  const profileButton = (
    <button
      type="button"
      title={sidebarCollapsed ? userName : undefined}
      aria-label={`Профиль: ${userName}`}
      className={cn(
        "orb:flex orb:items-center orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer",
        sidebarCollapsed
          ? "orb:w-[52px] orb:h-[54px] orb:mx-auto orb:justify-center orb:rounded-[16px]"
          : "orb:h-[48px] orb:px-3 orb:gap-2.5 orb:rounded-[14px] orb:w-full orb:text-left",
      )}
    >
      <span
        aria-hidden="true"
        className="orb:w-8 orb:h-8 orb:rounded-full orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:text-[13px] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center orb:shrink-0"
      >
        {getUserInitials(userName)}
      </span>
      {!sidebarCollapsed && (
        <>
          <span className="orb:flex-1 orb:min-w-0 orb:truncate orb:text-[14px] orb:leading-[20px] orb:font-medium">
            {userName}
          </span>
          <ChevronsUpDown className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </>
      )}
    </button>
  );

  return (
    <aside
      className={cn(
        "orb:hidden orb:md:flex orb:md:flex-col orb:fixed orb:left-[18px] orb:top-[104px] orb:bottom-[24px] orb:z-[var(--z-shell)] orb:rounded-[28px] glass orb:py-4 orb:transition-[width] orb:duration-[240ms] orb:ease-[var(--ease)]",
        sidebarCollapsed ? "orb:w-[82px]" : "orb:w-[224px]",
      )}
      aria-label="Основная навигация"
    >
      <nav
        className={cn(
          "orb:flex orb:flex-col orb:flex-1 orb:overflow-y-auto orb-scrollbar",
          sidebarCollapsed ? "orb:gap-[14px] orb:px-2" : "orb:gap-1.5 orb:px-3",
        )}
      >
        {mainItems.map(renderItem)}
      </nav>

      <div
        className={cn(
          "orb:pt-3 orb:border-t orb:border-[var(--divider)] orb:flex orb:flex-col orb:gap-1.5 orb:shrink-0",
          sidebarCollapsed ? "orb:px-2" : "orb:px-3",
        )}
      >
        {customBottomItems.map(renderItem)}
        {settingsItem && renderItem(settingsItem)}

        <ProfileMenu
          userName={userName}
          roleLabel={roleLabel}
          onLogout={onLogout ?? (() => {})}
          side="right"
          align="end"
          trigger={profileButton}
        />

        <Tooltip
          content={sidebarCollapsed ? "Развернуть меню" : "Свернуть меню"}
          side="right"
        >
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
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
  onLogout,
  hidden,
}: {
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  userName: string;
  roleLabel: string;
  onLogout?: () => void;
  hidden: boolean;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const themeCtx = useOptionalTheme();
  const theme = themeCtx?.theme ?? "system";
  const setThemeMode = themeCtx?.setThemeMode ?? (() => {});

  if (hidden) return null;

  const dockItems = nav.mainItems.slice(0, 4);
  const overflowItems = [
    ...nav.mainItems.slice(4),
    ...nav.customBottomItems,
    ...(nav.settingsItem ? [nav.settingsItem] : []),
  ];
  const overflowBadge = overflowItems.reduce((sum, item) => sum + (item.badge ?? 0), 0);
  const isMoreActive = overflowItems.some((item) => isNavItemActive(item, currentPath));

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
                {overflowItems.map((item) => {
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
            <span
              aria-hidden="true"
              className="orb:w-9 orb:h-9 orb:rounded-full orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:text-[14px] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center orb:shrink-0"
            >
              {getUserInitials(userName)}
            </span>
            <div className="orb:min-w-0">
              <p className="orb:text-[14px] orb:font-semibold orb:text-[var(--text)] orb:truncate">{userName}</p>
              <p className="orb:text-[12px] orb:text-[var(--muted)] orb:truncate">{roleLabel}</p>
            </div>
          </div>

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
  serviceSwitcherUrl,
  currentServiceUrl,
  serviceStatus,
  headerActions,
  userName,
  roleLabel,
  onLogout,
  children,
}: {
  appName: string;
  appLogo?: ReactNode;
  sectionTitle: string;
  nav: NormalizedAppNavigation;
  currentPath: string;
  onSelectNav: (item: AppNavItem) => void;
  serviceSwitcherUrl: string;
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
  headerActions?: ReactNode;
  userName: string;
  roleLabel: string;
  onLogout?: () => void;
  children: ReactNode;
}) {
  const { sidebarCollapsed } = useTheme();
  const { isMobileOverlayOpen } = useGlobalSearch();
  const homeItem = nav.mainItems[0] ?? nav.allItems[0];

  const brandNode = appLogo ?? (
    <>
      {appName}
      <span className="orb:text-[var(--accent)]">.</span>
    </>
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
          <h1
            className="orb:text-[16px] orb:leading-[24px] orb:font-medium orb:text-[var(--secondary)] orb:truncate"
            title={sectionTitle}
          >
            {sectionTitle}
          </h1>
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
        userName={userName}
        roleLabel={roleLabel}
        onLogout={onLogout}
      />

      <div
        className={cn(
          "orb:min-h-[100dvh] orb:flex orb:flex-col orb:transition-[padding-left] orb:duration-[240ms] orb:ease-[var(--ease)]",
          sidebarCollapsed ? "orb:md:pl-[118px]" : "orb:md:pl-[258px]",
        )}
      >
        <main className="orb:flex-1 orb:flex orb:flex-col orb:w-full orb:min-w-0 orb:md:pt-[80px] orb:pb-[calc(88px+env(safe-area-inset-bottom,0px))] orb:md:pb-8">
          <div className="orb:flex-1 orb:flex orb:flex-col orb:w-full orb:max-w-[1360px] orb:mx-auto orb:px-3 orb:min-[375px]:px-4 orb:md:px-[var(--page-padding-inline)] orb:pt-4 orb:md:pt-[var(--page-padding-top)]">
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
        onLogout={onLogout}
        hidden={isMobileOverlayOpen}
      />
    </div>
  );
}

export function AppShell({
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
  settingsPath,
  settingsAccess = true,
  settingsLabel,
  settingsBadge,
  settingsKeywords,
  children,
}: AppShellProps) {
  const { setThemeMode } = useTheme();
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

  const currentPath = activePath ?? internalPath;
  const activeNav = nav.allItems.find((item) => isNavItemActive(item, currentPath));
  const sectionTitle = pageTitle ?? activeNav?.label ?? "Главная";

  const handleSelectNav = (item: AppNavItem) => {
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
  };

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
  }, [nav.allItems, searchEntries, setThemeMode]);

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
            appName={appName}
            appLogo={appLogo}
            sectionTitle={sectionTitle}
            nav={nav}
            currentPath={currentPath}
            onSelectNav={handleSelectNav}
            serviceSwitcherUrl={serviceSwitcherUrl}
            currentServiceUrl={currentServiceUrl}
            serviceStatus={serviceStatus}
            headerActions={headerActions}
            userName={user?.name ?? "Профиль"}
            roleLabel={user?.roleLabel ?? "Учётная запись"}
            onLogout={onLogout}
          >
            {children}
          </AppShellFrame>
        </GlobalSearchProvider>
      </OrbitNavigationContext.Provider>
    </TooltipProvider>
  );
}
