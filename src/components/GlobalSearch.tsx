import { overlayDialogLayer } from "../lib/overlayLayer";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowUpRight, Check, ChevronRight, CornerDownLeft, RefreshCw, Search, X } from "lucide-react";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { useScrollLock } from "../lib/scrollLock";
import { InlineLoader } from "./FluidLoader";
import { useTheme } from "../theme/ThemeProvider";

export type SearchKind = "page" | "setting" | "action" | "appearance" | "data";

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle?: string;
  keywords: string[];
  icon: ReactNode;
  context?: string;
  providerId?: string;
  entityType?: string;
  entityId?: string;
  targetAnchor?: string;
  groupId?: string;
  route?: string;
  external?: boolean;
  onSelect?: () => void;
  secondaryAction?: {
    label: string;
    onSelect: () => void;
  };
}

export interface SearchProviderResult {
  entries: SearchEntry[];
  hasMore?: boolean;
}

export interface SearchProvider {
  id: string;
  label?: string;
  enabled?: boolean;
  search: (
    query: string,
    signal: AbortSignal,
    options?: { limit?: number },
  ) => Promise<SearchEntry[] | SearchProviderResult>;
}

interface GlobalSearchContextValue {
  open: boolean;
  isMobileOverlayOpen: boolean;
  setOpen: (open: boolean) => void;
  openSearch: () => void;
}

const GlobalSearchContext = createContext<GlobalSearchContextValue>({
  open: false,
  isMobileOverlayOpen: false,
  setOpen: () => {},
  openSearch: () => {},
});

export function useGlobalSearch() {
  return useContext(GlobalSearchContext);
}

const RECENT_KEY_PREFIX = "my_search_recent:";

function getRecentStorageKey(accountKey?: string | null): string | null {
  if (!accountKey) return null;
  return `${RECENT_KEY_PREFIX}${accountKey}`;
}

export function readRecentSearchIds(accountKey?: string | null): string[] {
  const key = getRecentStorageKey(accountKey);
  if (!key) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function writeRecentSearchId(accountKey: string | null | undefined, id: string) {
  const key = getRecentStorageKey(accountKey);
  if (!key) return;
  try {
    const current = readRecentSearchIds(accountKey).filter((x) => x !== id);
    window.localStorage.setItem(key, JSON.stringify([id, ...current].slice(0, 5)));
  } catch {
    /* ignore storage errors */
  }
}

export function clearRecentSearchIds(accountKey?: string | null) {
  const key = getRecentStorageKey(accountKey);
  if (!key) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore storage errors */
  }
}

function normalizeQuery(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, " ");
}

function scoreEntry(entry: SearchEntry, q: string, activeGroupId?: string): number {
  if (!q) return 1;
  const title = entry.title.toLowerCase();
  const subtitle = (entry.subtitle ?? "").toLowerCase();
  let base = 0;
  if (title === q) base = 100;
  else if (title.startsWith(q)) base = 80;
  else if (title.split(/\s+/).some((w) => w.startsWith(q))) base = 60;
  else if (title.includes(q)) base = 50;
  else if (entry.keywords.some((k) => k.toLowerCase().includes(q))) base = 40;
  else if (subtitle.includes(q)) base = 20;
  if (base === 0) return 0;
  if (activeGroupId && (entry.providerId === activeGroupId || entry.groupId === activeGroupId)) {
    return base + 12;
  }
  return base;
}

function renderHighlightedTitle(title: string, query: string): ReactNode {
  const q = normalizeQuery(query);
  if (!q) return title;
  const idx = title.toLowerCase().indexOf(q);
  if (idx === -1) return title;
  return (
    <>
      {title.slice(0, idx)}
      <span className="orb:font-semibold">{title.slice(idx, idx + q.length)}</span>
      {title.slice(idx + q.length)}
    </>
  );
}

export interface GlobalSearchProviderProps {
  entries: SearchEntry[];
  providers?: SearchProvider[];
  accountKey?: string | null;
  activeContext?: string;
  onNavigate: (route: string, external?: boolean) => void;
  children: ReactNode;
}

const EMPTY_PROVIDERS: SearchProvider[] = [];

export function GlobalSearchProvider({
  entries,
  providers = EMPTY_PROVIDERS,
  accountKey = null,
  activeContext,
  onNavigate,
  children,
}: GlobalSearchProviderProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [remoteLimit, setRemoteLimit] = useState(8);
  const [retryToken, setRetryToken] = useState(0);
  const [remoteEntries, setRemoteEntries] = useState<SearchEntry[]>([]);
  const [remoteHasMore, setRemoteHasMore] = useState(false);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [providerErrors, setProviderErrors] = useState<{ id: string; label: string }[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>(() => readRecentSearchIds(accountKey));
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767px)").matches
      : false,
  );
  const [vvHeight, setVvHeight] = useState<number | null>(null);
  const [vvTop, setVvTop] = useState(0);

  const { theme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const prevAccountRef = useRef<string | null>(accountKey);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const wasOpenRef = useRef(false);
  const skipRestoreFocusRef = useRef(false);
  const routeAtOpenRef = useRef<string | null>(null);

  const enabledProviders = useMemo(
    () => providers.filter((p) => p.enabled !== false),
    [providers],
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (prevAccountRef.current !== accountKey) {
      prevAccountRef.current = accountKey;
      setQuery("");
      setScope("all");
      setRemoteEntries([]);
      setProviderErrors([]);
      setRemoteHasMore(false);
      setActiveIndex(0);
      setRecentIds(readRecentSearchIds(accountKey));
    }
  }, [accountKey]);

  const captureFocusOrigin = useCallback(() => {
    if (typeof document === "undefined") {
      prevFocusRef.current = null;
    } else {
      const active = document.activeElement;
      prevFocusRef.current =
        active instanceof HTMLElement && active !== document.body && active !== document.documentElement
          ? active
          : null;
    }
    routeAtOpenRef.current = typeof window !== "undefined" ? window.location.href : null;
    skipRestoreFocusRef.current = false;
  }, []);

  const [layerDepth, setLayerDepth] = useState(1);
  const searchLayer = overlayDialogLayer(layerDepth);
  const setSearchOpen = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen && !openRef.current) {
        captureFocusOrigin();
        const origin = document.activeElement?.closest<HTMLElement>("[data-layer-depth]");
        setLayerDepth(Number(origin?.dataset.layerDepth ?? 0) + 1);
      }
      setOpen(nextOpen);
    },
    [captureFocusOrigin],
  );

  const openSearch = useCallback(() => {
    setSearchOpen(true);
  }, [setSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!openRef.current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setSearchOpen]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      setRecentIds(readRecentSearchIds(accountKey));
      return;
    }
    setRemoteLimit(8);
    setActiveIndex(0);
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;

    const target = prevFocusRef.current;
    const shouldSkip = skipRestoreFocusRef.current;
    const routeChanged =
      typeof window !== "undefined" &&
      routeAtOpenRef.current !== null &&
      window.location.href !== routeAtOpenRef.current;

    prevFocusRef.current = null;
    routeAtOpenRef.current = null;
    skipRestoreFocusRef.current = false;

    if (shouldSkip || routeChanged || !target || !target.isConnected) {
      return;
    }
    const active = typeof document !== "undefined" ? document.activeElement : null;
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      active !== document.documentElement &&
      active !== target &&
      !dialogContentRef.current?.contains(active)
    ) {
      return;
    }
    target.focus();
  }, [open, accountKey]);

  useEffect(() => {
    if (!open) return;
    const el = document.querySelector(`[data-orb-search-idx="${activeIndex}"]`);
    if (el && typeof (el as HTMLElement).scrollIntoView === "function") {
      (el as HTMLElement).scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  const isMobileOverlayOpen = open && isMobile;
  useScrollLock(open);

  useEffect(() => {
    if (!isMobileOverlayOpen) return;

    const vv = window.visualViewport;
    const syncViewport = () => {
      if (vv) {
        setVvHeight(vv.height);
        setVvTop(vv.offsetTop);
      } else {
        setVvHeight(window.innerHeight);
        setVvTop(0);
      }
    };
    syncViewport();
    vv?.addEventListener("resize", syncViewport);
    vv?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    const timer = window.setTimeout(() => mobileInputRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(timer);
      vv?.removeEventListener("resize", syncViewport);
      vv?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      setVvHeight(null);
      setVvTop(0);
    };
  }, [isMobileOverlayOpen]);

  useEffect(() => {
    const q = normalizeQuery(query);
    if (!open || !q || enabledProviders.length === 0) {
      setRemoteEntries((prev) => (prev.length === 0 ? prev : []));
      setProviderErrors((prev) => (prev.length === 0 ? prev : []));
      setRemoteHasMore(false);
      setLoadingRemote(false);
      return;
    }

    const activeProviders = enabledProviders.filter(
      (p) => scope === "all" || scope === p.id,
    );
    if (activeProviders.length === 0) {
      setRemoteEntries([]);
      setProviderErrors([]);
      setRemoteHasMore(false);
      setLoadingRemote(false);
      return;
    }

    const controller = new AbortController();
    const requestAccount = accountKey;
    setLoadingRemote(true);
    setProviderErrors([]);

    const timer = window.setTimeout(() => {
      Promise.allSettled(
        activeProviders.map(async (p) => ({
          provider: p,
          result: await p.search(q, controller.signal, { limit: remoteLimit }),
        })),
      )
        .then((settled) => {
          if (controller.signal.aborted || prevAccountRef.current !== requestAccount) return;
          const merged: SearchEntry[] = [];
          const seen = new Set<string>();
          const errs: { id: string; label: string }[] = [];
          let anyHasMore = false;

          for (let i = 0; i < settled.length; i += 1) {
            const outcome = settled[i]!;
            const prov = activeProviders[i]!;
            if (outcome.status === "fulfilled") {
              const raw = outcome.value.result;
              const items = Array.isArray(raw) ? raw : raw.entries;
              if (!Array.isArray(raw) && raw.hasMore) anyHasMore = true;
              for (const item of items) {
                if (!seen.has(item.id)) {
                  seen.add(item.id);
                  merged.push({ ...item, providerId: item.providerId ?? prov.id });
                }
              }
            } else {
              errs.push({ id: prov.id, label: prov.label ?? prov.id });
            }
          }
          setRemoteEntries(merged);
          setProviderErrors(errs);
          setRemoteHasMore(anyHasMore);
          setLoadingRemote(false);
        })
        .catch(() => {
          if (!controller.signal.aborted) setLoadingRemote(false);
        });
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, scope, remoteLimit, retryToken, enabledProviders, accountKey]);

  const scopeChips = useMemo(() => {
    const chips: { id: string; label: string }[] = [
      { id: "all", label: "Везде" },
      { id: "page", label: "Страницы" },
      { id: "setting", label: "Настройки" },
    ];
    for (const p of enabledProviders) {
      chips.push({ id: p.id, label: p.label ?? p.id });
    }
    if (entries.some((e) => e.kind === "action")) {
      chips.push({ id: "action", label: "Действия" });
    }
    return chips;
  }, [enabledProviders, entries]);

  const groupedResults = useMemo(() => {
    const q = normalizeQuery(query);
    const seen = new Set<string>();
    const all: SearchEntry[] = [];
    for (const item of [...entries, ...remoteEntries]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        all.push(item);
      }
    }

    if (!q) {
      const recentSet = new Set(recentIds);
      const recent = recentIds
        .map((id) => all.find((e) => e.id === id))
        .filter((e): e is SearchEntry => Boolean(e));
      const nav = entries
        .filter((e) => e.kind === "page" && !recentSet.has(e.id) && (scope === "all" || scope === "page"))
        .slice(0, 8);
      const settings =
        scope === "setting"
          ? entries.filter((e) => e.kind === "setting").slice(0, 8)
          : [];
      const actions =
        scope === "all" || scope === "action"
          ? entries.filter((e) => e.kind === "action").slice(0, 6)
          : [];
      const appearance = scope === "all" ? entries.filter((e) => e.kind === "appearance") : [];
      const groups: { id: string; label: string; items: SearchEntry[] }[] = [];
      if (recent.length > 0 && scope === "all") groups.push({ id: "recent", label: "Недавние", items: recent });
      if (nav.length > 0) groups.push({ id: "nav", label: "Страницы", items: nav });
      if (settings.length > 0) groups.push({ id: "settings", label: "Настройки", items: settings });
      if (actions.length > 0) groups.push({ id: "actions", label: "Действия", items: actions });
      if (appearance.length > 0) groups.push({ id: "appearance", label: "Оформление", items: appearance });
      return groups;
    }

    const filteredAll = all.filter((entry) => {
      if (scope === "all") return true;
      if (scope === "page") return entry.kind === "page";
      if (scope === "setting") return entry.kind === "setting";
      if (scope === "action") return entry.kind === "action";
      return entry.providerId === scope || entry.groupId === scope;
    });

    const scored = filteredAll
      .map((entry) => ({ entry, score: scoreEntry(entry, q, activeContext) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));

    const groups: { id: string; label: string; items: SearchEntry[] }[] = [];
    const pushGroup = (id: string, label: string, pred: (e: SearchEntry) => boolean) => {
      const items = scored.filter((x) => pred(x.entry)).slice(0, remoteLimit).map((x) => x.entry);
      if (items.length > 0) groups.push({ id, label, items });
    };

    if (activeContext === "services") {
      pushGroup("services", "Сервисы", (e) => e.providerId === "services");
    } else if (activeContext === "notifications") {
      pushGroup("notifications", "Уведомления", (e) => e.providerId === "notifications");
    } else if (activeContext === "events") {
      pushGroup("events", "События", (e) => e.providerId === "events");
    } else if (activeContext === "settings") {
      pushGroup("settings", "Настройки", (e) => e.kind === "setting");
    }

    const addedIds = new Set(groups.map((g) => g.id));
    if (!addedIds.has("services")) pushGroup("services", "Сервисы", (e) => e.providerId === "services");
    if (!addedIds.has("notifications")) pushGroup("notifications", "Уведомления", (e) => e.providerId === "notifications");
    if (!addedIds.has("events")) pushGroup("events", "События", (e) => e.providerId === "events");
    if (!addedIds.has("settings")) pushGroup("settings", "Настройки", (e) => e.kind === "setting");
    pushGroup("nav", "Страницы", (e) => e.kind === "page");
    pushGroup(
      "data",
      "Данные",
      (e) =>
        e.kind === "data" &&
        e.providerId !== "services" &&
        e.providerId !== "notifications" &&
        e.providerId !== "events",
    );
    pushGroup("actions", "Действия", (e) => e.kind === "action");
    pushGroup("appearance", "Оформление", (e) => e.kind === "appearance");

    return groups;
  }, [entries, remoteEntries, query, recentIds, scope, activeContext, remoteLimit]);

  const flatItems = useMemo(() => groupedResults.flatMap((g) => g.items), [groupedResults]);

  useEffect(() => {
    setActiveIndex((prev) => (flatItems.length === 0 ? 0 : Math.min(prev, flatItems.length - 1)));
  }, [flatItems.length]);

  const executeEntry = useCallback(
    (entry: SearchEntry) => {
      if (entry.kind !== "appearance" && entry.kind !== "action") {
        writeRecentSearchId(accountKey, entry.id);
      }
      if (entry.onSelect) {
        entry.onSelect();
      } else if (entry.route) {
        skipRestoreFocusRef.current = true;
        onNavigate(entry.route, entry.external);
      }
      setSearchOpen(false);
    },
    [onNavigate, accountKey, setSearchOpen],
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setSearchOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      }
    } else if (e.key === "Enter") {
      const target = flatItems[activeIndex];
      if (target) {
        e.preventDefault();
        executeEntry(target);
      }
    }
  };

  let runningIndex = -1;

  const renderCategories = (
    <div
      className="orb:flex orb:items-center orb:gap-1.5 orb:overflow-x-auto orb-scrollbar orb:pb-2 orb:border-b orb:border-[var(--divider)] orb:shrink-0"
      role="tablist"
      aria-label="Области поиска"
    >
      {scopeChips.map((chip) => {
        const selected = scope === chip.id;
        return (
          <button
            key={chip.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => {
              setScope(chip.id);
              setActiveIndex(0);
            }}
            className={cn(
              "orb:px-2.5 orb:h-7 orb:rounded-full orb:text-[12px] orb:leading-[16px] orb:font-medium orb:whitespace-nowrap orb:transition-colors orb:cursor-pointer orb:shrink-0",
              selected
                ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                : "orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
            )}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );

  const renderResults = (
    <>
      {providerErrors.length > 0 && (
        <div
          role="status"
          className="orb:rounded-[12px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:px-3 orb:py-2 orb:flex orb:items-center orb:justify-between orb:gap-2 orb:text-[12px] orb:text-[var(--secondary)]"
        >
          <span>
            Не удалось загрузить: {providerErrors.map((e) => e.label).join(", ")}
          </span>
          <button
            type="button"
            onClick={() => setRetryToken((prev) => prev + 1)}
            className="orb:inline-flex orb:items-center orb:gap-1 orb:text-[var(--accent-ink)] orb:font-medium orb:hover:underline orb:cursor-pointer orb:shrink-0"
          >
            <RefreshCw className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
            Повторить
          </button>
        </div>
      )}

      {groupedResults.length === 0 ? (
        <div className="orb:py-10 orb:text-center orb:text-[14px] orb:text-[var(--muted)]">
          {loadingRemote ? (
            <span className="orb:inline-flex orb:items-center orb:gap-2">
              <InlineLoader size={16} />
              <span>Поиск...</span>
            </span>
          ) : (
            "Ничего не найдено"
          )}
        </div>
      ) : (
        groupedResults.map((group) => (
          <div key={group.id}>
            <div className="orb:flex orb:items-center orb:justify-between orb:px-2 orb:pt-2 orb:pb-1.5">
              <span className="orb:text-[12px] orb:leading-[18px] orb:font-medium orb:text-[var(--muted)]">
                {group.label}
              </span>
              {group.id === "recent" && accountKey && (
                <button
                  type="button"
                  onClick={() => {
                    clearRecentSearchIds(accountKey);
                    setRecentIds([]);
                  }}
                  className="orb:text-[11px] orb:text-[var(--muted)] orb:hover:text-[var(--text)] orb:cursor-pointer"
                >
                  Очистить историю
                </button>
              )}
            </div>
            <div className="orb:space-y-0.5">
              {group.items.map((entry) => {
                runningIndex += 1;
                const idx = runningIndex;
                const isActive = idx === activeIndex;
                const isCurrentTheme =
                  (entry.id === "theme:light" && theme === "light") ||
                  (entry.id === "theme:dark" && theme === "dark") ||
                  (entry.id === "theme:system" && theme === "system");
                return (
                  <div key={entry.id} className="orb:flex orb:items-center orb:gap-1">
                    <button
                      type="button"
                      data-orb-search-idx={idx}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeEntry(entry)}
                      className={cn(
                        "orb:flex-1 orb:min-w-0 orb:flex orb:items-center orb:gap-3 orb:min-h-[44px] orb:px-2.5 orb:py-2 orb:rounded-[12px] orb:text-left orb:transition-colors orb:cursor-pointer",
                        isActive ? "orb:bg-[var(--input)]" : "orb:hover:bg-[var(--input)]/70",
                      )}
                    >
                      <span className="orb:w-8 orb:h-8 orb:rounded-[9px] orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:inline-flex orb:items-center orb:justify-center orb:shrink-0">
                        {entry.icon}
                      </span>
                      <span className="orb:flex-1 orb:min-w-0">
                        <span className="orb:block orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:truncate">
                          {renderHighlightedTitle(entry.title, query)}
                        </span>
                        {(entry.subtitle || entry.context) && (
                          <span className="orb:block orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] orb:truncate">
                            {[entry.subtitle, entry.context].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </span>
                      {isCurrentTheme ? (
                        <Check className="orb:w-4 orb:h-4 orb:text-[var(--accent-ink)] orb:shrink-0" aria-hidden="true" />
                      ) : entry.external ? (
                        <ArrowUpRight className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {entry.secondaryAction && (
                      <button
                        type="button"
                        aria-label={entry.secondaryAction.label}
                        title={entry.secondaryAction.label}
                        onClick={() => {
                          entry.secondaryAction?.onSelect();
                          setSearchOpen(false);
                        }}
                        className="orb:w-9 orb:h-9 orb:rounded-[10px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--accent-ink)] orb:cursor-pointer orb:shrink-0"
                      >
                        <ArrowUpRight className="orb:w-4 orb:h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {remoteHasMore && (
        <div className="orb:pt-1 orb:text-center">
          <button
            type="button"
            onClick={() => setRemoteLimit((prev) => prev + 8)}
            className="orb:text-[13px] orb:font-medium orb:text-[var(--accent-ink)] orb:hover:underline orb:px-3 orb:py-1.5 orb:cursor-pointer"
          >
            Показать остальные результаты
          </button>
        </div>
      )}
    </>
  );

  return (
    <GlobalSearchContext.Provider value={{ open, isMobileOverlayOpen, setOpen: setSearchOpen, openSearch }}>
      {children}

      {isMobileOverlayOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dialogContentRef}
            role="dialog"
            aria-modal="true"
            aria-label="Глобальный поиск"
            onKeyDown={handleKeyDown}
            style={{
              zIndex: searchLayer.dialogZ,
              top: `${vvTop}px`,
              height: vvHeight ? `${vvHeight}px` : "100dvh",
            }}
            className="orb:fixed orb:inset-x-0 orb:z-[var(--z-dialog)] orb-canvas orb:bg-[var(--bg)] orb:text-[var(--text)] orb:flex orb:flex-col orb:pt-[env(safe-area-inset-top,0px)] orb:pb-[env(safe-area-inset-bottom,0px)]"
          >
            <div className="orb:px-3 orb:py-2.5 orb:border-b orb:border-[var(--divider)] orb:flex orb:items-center orb:gap-2 orb:shrink-0">
              <div className="orb:flex-1 orb:min-w-0 orb:flex orb:items-center orb:gap-2 orb:h-11 orb:rounded-[12px] orb:bg-[var(--input)] orb:px-3">
                <Search className="orb:w-[18px] orb:h-[18px] orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={mobileInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Поиск по приложению"
                  className="orb:flex-1 orb:min-w-0 orb:bg-transparent orb:text-[16px] orb:leading-[22px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Очистить"
                    onClick={() => setQuery("")}
                    className="orb:w-7 orb:h-7 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--muted)] orb:hover:text-[var(--text)] orb:cursor-pointer orb:shrink-0"
                  >
                    <X className="orb:w-4 orb:h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="orb:min-h-[44px] orb:px-2.5 orb:text-[14px] orb:font-medium orb:text-[var(--accent-ink)] orb:cursor-pointer orb:shrink-0"
              >
                Отмена
              </button>
            </div>

            <div className="orb:px-3 orb:pt-2 orb:shrink-0">{renderCategories}</div>

            <div className="orb:flex-1 orb:min-h-0 orb:overflow-y-auto orb-scrollbar orb:overscroll-contain orb:px-3 orb:py-2 orb:space-y-3">
              {renderResults}
            </div>
          </div>,
          document.body,
        )}

      <DialogPrimitive.Root open={open && !isMobile} onOpenChange={setSearchOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="modal-overlay" style={{ zIndex: searchLayer.scrimZ }} />
          <div style={{ zIndex: searchLayer.dialogZ }} className="modal-positioner orb:!items-start orb:pt-[5vh] orb:md:pt-[10vh]">
            <DialogPrimitive.Content
              ref={dialogContentRef}
              data-layer-depth={layerDepth}
              aria-label="Глобальный поиск"
              onKeyDown={handleKeyDown}
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                inputRef.current?.focus();
              }}
              onCloseAutoFocus={(e) => {
                e.preventDefault();
              }}
              className="modal-panel orb:!w-[min(600px,calc(100vw-24px))] orb:!p-4 orb:!max-h-[min(620px,80dvh)]"
            >
              <DialogPrimitive.Title className="orb:sr-only">
                Поиск по приложению
              </DialogPrimitive.Title>
              <div className="orb:flex orb:items-center orb:gap-3 orb:min-h-[52px] orb:pb-3 orb:border-b orb:border-[var(--divider)]">
                <Search className="orb:w-5 orb:h-5 orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Найти страницу, настройку, сервис, событие или уведомление"
                  className="orb:flex-1 orb:min-w-0 orb:bg-transparent orb:text-[16px] orb:leading-[24px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="orb:text-[12px] orb:text-[var(--muted)] orb:hover:text-[var(--text)] orb:px-2 orb:py-1 orb:rounded-md orb:cursor-pointer"
                  >
                    Очистить
                  </button>
                )}
                <DialogPrimitive.Close
                  aria-label="Закрыть поиск"
                  className="orb:w-8 orb:h-8 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:cursor-pointer orb:shrink-0"
                >
                  <X className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              <div className="orb:pt-2.5 orb:shrink-0">{renderCategories}</div>

              <div className="command-results orb-scrollbar orb:flex-1 orb:min-h-0 orb:py-2 orb:space-y-3">
                {renderResults}
              </div>

              <div className="orb:hidden orb:md:flex orb:items-center orb:justify-between orb:pt-2.5 orb:border-t orb:border-[var(--divider)] orb:text-[12px] orb:text-[var(--muted)] orb:shrink-0">
                <span className="orb:inline-flex orb:items-center orb:gap-2">
                  <span>↑ ↓ Выбрать</span>
                  <span className="orb:inline-flex orb:items-center orb:gap-1">
                    <CornerDownLeft className="orb:w-3.5 orb:h-3.5" aria-hidden="true" /> Открыть
                  </span>
                  <span>Esc Закрыть</span>
                </span>
                {loadingRemote && (
                  <span className="orb:inline-flex orb:items-center orb:gap-1.5">
                    <InlineLoader size={16} />
                    <span>Поиск...</span>
                  </span>
                )}
              </div>
            </DialogPrimitive.Content>
          </div>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </GlobalSearchContext.Provider>
  );
}
