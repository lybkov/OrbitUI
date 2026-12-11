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
import { ServiceState, ServiceStatus } from "./ServiceStatus";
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

export interface AppShellServiceStatus {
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
  currentServiceUrl?: string;
  serviceStatus?: AppShellServiceStatus;
  headerActions?: ReactNode;
  user?: AppShellUser;
  onLogout?: () => void;
  children: ReactNode;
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
    <div className="flex items-center gap-2 md:gap-3 shrink-0">
      {headerActions}

      {serviceStatus && (
        <ServiceStatus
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
          className="w-[44px] h-[44px] md:w-[164px] md:h-[var(--button-h)] rounded-full bg-[var(--input)] border border-[var(--border)] text-[var(--secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)] active:scale-[0.98] transition-[background-color,transform] duration-[120ms] ease-[var(--ease)] inline-flex items-center justify-center md:justify-between px-0 md:px-3 gap-2 cursor-pointer shrink-0"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Search className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden md:inline text-[14px] leading-[20px] font-medium truncate">
              Поиск
            </span>
          </span>
          <kbd className="hidden md:inline-flex items-center px-[5px] py-[2px] text-[11px] leading-[14px] font-medium text-[var(--muted)] border border-[var(--border)] rounded-[5px] shrink-0">
            {isMac ? "⌘ K" : "Ctrl+K"}
          </kbd>
        </button>
      </Tooltip>
    </div>
  );
}

function OrbitSidebar({
  navigation,
  currentPath,
  onSelect,
  userName,
  roleLabel,
  onLogout,
}: {
  navigation: AppNavItem[];
  currentPath: string;
  onSelect: (item: AppNavItem) => void;
  userName: string;
  roleLabel: string;
  onLogout?: () => void;
}) {
  const { sidebarCollapsed, setSidebarCollapsed } = useTheme();
  const mainItems = navigation.filter((i) => i.pinned !== "bottom");
  const bottomItems = navigation.filter((i) => i.pinned === "bottom");

  const renderItem = (item: AppNavItem) => {
    const Icon = item.icon;
    const isActive = isNavItemActive(item, currentPath);
    const badgeCount = item.badge ?? 0;
    const badge =
      badgeCount > 0 ? (
        <span
          aria-label={`Уведомлений: ${badgeCount}`}
          className={cn(
            "rounded-full bg-[var(--accent-solid)] text-[var(--on-accent)] text-[10px] font-semibold inline-flex items-center justify-center tabular-nums",
            sidebarCollapsed
              ? "absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1"
              : "min-w-[20px] h-[20px] px-1.5 shrink-0",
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
          "relative flex items-center text-left transition-[background-color,color] duration-[120ms] ease-[var(--ease)] cursor-pointer",
          sidebarCollapsed
            ? "w-[52px] h-[54px] mx-auto justify-center rounded-[16px]"
            : "w-full h-[48px] px-3.5 gap-3 rounded-[14px]",
          isActive
            ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
            : "bg-transparent text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)]",
        )}
      >
        <span className="relative inline-flex items-center justify-center shrink-0">
          <Icon className="w-[24px] h-[24px] shrink-0" strokeWidth={1.85} aria-hidden="true" />
          {sidebarCollapsed && badge}
        </span>
        {!sidebarCollapsed && (
          <span className="truncate flex-1 text-[14px] leading-[20px] font-medium">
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
        "flex items-center text-[var(--text)] hover:bg-[var(--input)] transition-colors cursor-pointer",
        sidebarCollapsed
          ? "w-[52px] h-[54px] mx-auto justify-center rounded-[16px]"
          : "h-[48px] px-3 gap-2.5 rounded-[14px] w-full text-left",
      )}
    >
      <span
        aria-hidden="true"
        className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] text-[13px] font-semibold inline-flex items-center justify-center shrink-0"
      >
        {getUserInitials(userName)}
      </span>
      {!sidebarCollapsed && (
        <>
          <span className="flex-1 min-w-0 truncate text-[14px] leading-[20px] font-medium">
            {userName}
          </span>
          <ChevronsUpDown className="w-4 h-4 text-[var(--muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </>
      )}
    </button>
  );

  return (
    <aside
      className={cn(
        "hidden md:flex md:flex-col fixed left-[18px] top-[104px] bottom-[24px] z-[var(--z-shell)] rounded-[28px] glass py-4 transition-[width] duration-[240ms] ease-[var(--ease)]",
        sidebarCollapsed ? "w-[82px]" : "w-[224px]",
      )}
      aria-label="Основная навигация"
    >
      <nav
        className={cn(
          "flex flex-col flex-1 overflow-y-auto orb-scrollbar",
          sidebarCollapsed ? "gap-[14px] px-2" : "gap-1.5 px-3",
        )}
      >
        {mainItems.map(renderItem)}
      </nav>

      <div
        className={cn(
          "pt-3 border-t border-[var(--divider)] flex flex-col gap-1.5 shrink-0",
          sidebarCollapsed ? "px-2" : "px-3",
        )}
      >
        {bottomItems.map(renderItem)}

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
              "flex items-center text-[var(--muted)] hover:bg-[var(--input)] hover:text-[var(--text)] transition-colors cursor-pointer",
              sidebarCollapsed
                ? "w-[52px] h-[44px] mx-auto justify-center rounded-[14px]"
                : "h-[44px] px-3.5 gap-3 rounded-[14px] text-[13px] font-medium",
            )}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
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
  navigation,
  currentPath,
  onSelect,
  userName,
  roleLabel,
  onLogout,
  hidden,
}: {
  navigation: AppNavItem[];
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

  const dockItems = navigation.filter((i) => i.pinned !== "bottom").slice(0, 4);
  const dockIds = new Set(dockItems.map((i) => i.id));
  const overflowItems = navigation.filter((i) => !dockIds.has(i.id));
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
        className="md:hidden fixed bottom-[calc(8px+env(safe-area-inset-bottom,0px))] inset-x-[12px] z-[var(--z-shell)] h-[64px] rounded-[28px] orb-dock px-[6px] flex items-center"
        aria-label="Мобильная навигация"
      >
        <div
          className="grid w-full h-full items-center"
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
                  "flex flex-col items-center justify-center gap-0.5 min-w-0 min-h-[48px] rounded-[16px] px-1 text-[10px] leading-[14px] font-medium transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "text-[var(--secondary)]",
                )}
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={1.8} aria-hidden="true" />
                <span className="truncate max-w-full">{item.mobileLabel ?? item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Ещё"
            aria-expanded={moreOpen}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 min-w-0 min-h-[48px] rounded-[16px] px-1 text-[10px] leading-[14px] font-medium transition-colors cursor-pointer",
              isMoreActive || moreOpen
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--secondary)]",
            )}
          >
            <span className="relative inline-flex items-center justify-center">
              <MoreHorizontal className="w-[21px] h-[21px]" strokeWidth={1.8} aria-hidden="true" />
              {overflowBadge > 0 && (
                <span
                  aria-label={`Уведомлений: ${overflowBadge}`}
                  className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--accent-solid)] text-[var(--on-accent)] text-[10px] font-semibold inline-flex items-center justify-center tabular-nums"
                >
                  {overflowBadge > 99 ? "99+" : overflowBadge}
                </span>
              )}
            </span>
            <span className="truncate max-w-full">Ещё</span>
          </button>
        </div>
      </nav>

      <BottomSheet open={moreOpen} onOpenChange={setMoreOpen} title="Меню и профиль">
        <div className="space-y-4">
          {overflowItems.length > 0 && (
            <>
              <div className="space-y-1">
                {overflowItems.map((item) => {
                  const Icon = item.icon;
                  const badgeCount = item.badge ?? 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMoreOpen(false);
                        onSelect(item);
                      }}
                      className="w-full min-h-[48px] px-3 rounded-[12px] flex items-center gap-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--input)] transition-colors cursor-pointer"
                    >
                      <Icon className="w-5 h-5 text-[var(--secondary)]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {badgeCount > 0 && (
                        <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[var(--accent-solid)] text-[var(--on-accent)] text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                          {badgeCount > 99 ? "99+" : badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="h-px bg-[var(--divider)]" />
            </>
          )}

          <div className="flex items-center gap-3 px-2">
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] text-[14px] font-semibold inline-flex items-center justify-center shrink-0"
            >
              {getUserInitials(userName)}
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[var(--text)] truncate">{userName}</p>
              <p className="text-[12px] text-[var(--muted)] truncate">{roleLabel}</p>
            </div>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="Выбор темы">
            <p className="px-2 text-[12px] font-medium text-[var(--muted)]">Оформление</p>
            <div className="grid grid-cols-3 gap-2">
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
                      "min-h-[44px] px-2 py-2 rounded-[12px] border flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer",
                      active
                        ? "bg-[var(--accent-soft)] border-[color-mix(in_srgb,var(--accent)_35%,transparent)] text-[var(--accent-ink)] font-medium"
                        : "bg-[var(--input)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--raised)]",
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-[12px] leading-[16px] truncate max-w-full">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {onLogout && (
            <>
              <div className="h-px bg-[var(--divider)]" />
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onLogout();
                }}
                className="w-full min-h-[48px] px-3 rounded-[12px] flex items-center gap-3 text-[14px] font-medium text-[var(--danger)] hover:bg-[var(--icon-danger-bg)]/55 transition-colors cursor-pointer"
              >
                <LogOut className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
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
  navigation,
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
  navigation: AppNavItem[];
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
  const homeItem = navigation[0];

  const brandNode = appLogo ?? (
    <>
      {appName}
      <span className="text-[var(--accent)]">.</span>
    </>
  );

  return (
    <div className="min-h-[100dvh] w-full orb-canvas text-[var(--text)]">
      <header className="hidden md:flex fixed top-0 inset-x-0 z-[var(--z-shell)] h-[80px] px-6 items-center justify-between gap-4 glass border-x-0 border-t-0">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => homeItem && onSelectNav(homeItem)}
              className="text-[28px] leading-[32px] font-bold tracking-tight text-[var(--text)] rounded-lg px-2 shrink-0 cursor-pointer"
            >
              {brandNode}
            </button>
            <ServiceSwitcher
              apiUrl={serviceSwitcherUrl}
              currentServiceUrl={currentServiceUrl}
            />
          </div>
          <span className="h-7 w-px bg-[var(--divider)] shrink-0" aria-hidden="true" />
          <h1
            className="text-[16px] leading-[24px] font-medium text-[var(--secondary)] truncate"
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
        className="md:hidden sticky top-0 z-[var(--z-shell)] h-[calc(56px+env(safe-area-inset-top,0px))] pt-[env(safe-area-inset-top,0px)] px-3 flex items-center justify-between gap-2 glass border-x-0 border-t-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => homeItem && onSelectNav(homeItem)}
              className="text-[24px] leading-[28px] font-bold tracking-tight text-[var(--text)] rounded-lg px-1 min-h-[44px] inline-flex items-center shrink-0 cursor-pointer"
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
              className="text-[14px] leading-[20px] font-medium text-[var(--secondary)] truncate border-l border-[var(--divider)] pl-2.5"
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
        navigation={navigation}
        currentPath={currentPath}
        onSelect={onSelectNav}
        userName={userName}
        roleLabel={roleLabel}
        onLogout={onLogout}
      />

      <div
        className={cn(
          "min-h-[100dvh] flex flex-col transition-[padding-left] duration-[240ms] ease-[var(--ease)]",
          sidebarCollapsed ? "md:pl-[118px]" : "md:pl-[258px]",
        )}
      >
        <main className="flex-1 flex flex-col w-full min-w-0 md:pt-[80px] pb-[calc(88px+env(safe-area-inset-bottom,0px))] md:pb-8">
          <div className="flex-1 flex flex-col w-full max-w-[1360px] mx-auto px-3 min-[375px]:px-4 md:px-[var(--page-padding-inline)] pt-4 md:pt-[var(--page-padding-top)]">
            {children}
          </div>
        </main>
      </div>

      <OrbitMobileNav
        navigation={navigation}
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
  children,
}: AppShellProps) {
  const { setThemeMode } = useTheme();
  const [internalPath, setInternalPath] = useState<string>(
    () => navigation[0]?.to ?? navigation[0]?.id ?? "/",
  );

  const currentPath = activePath ?? internalPath;
  const activeNav = navigation.find((item) => isNavItemActive(item, currentPath));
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
    const pageEntries: SearchEntry[] = navigation.map((item) => {
      const Icon = item.icon;
      const target = item.to ?? item.id;
      return {
        id: `page:${item.id}`,
        title: item.label,
        subtitle: "Раздел",
        kind: "page",
        route: target,
        keywords: item.keywords ?? [],
        icon: <Icon className="w-4 h-4" strokeWidth={1.75} />,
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
        icon: <Sun className="w-4 h-4" strokeWidth={1.75} />,
        onSelect: () => setThemeMode("light"),
      },
      {
        id: "theme:dark",
        title: "Тёмная тема",
        subtitle: "Оформление",
        kind: "appearance",
        keywords: ["theme", "dark", "тёмная", "темная", "тема"],
        icon: <Moon className="w-4 h-4" strokeWidth={1.75} />,
        onSelect: () => setThemeMode("dark"),
      },
      {
        id: "theme:system",
        title: "Системная тема",
        subtitle: "Оформление",
        kind: "appearance",
        keywords: ["theme", "system", "авто", "системная", "тема"],
        icon: <Monitor className="w-4 h-4" strokeWidth={1.75} />,
        onSelect: () => setThemeMode("system"),
      },
    ];

    return [...pageEntries, ...searchEntries, ...appearanceEntries];
  }, [navigation, searchEntries, setThemeMode]);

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
            navigation={navigation}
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
