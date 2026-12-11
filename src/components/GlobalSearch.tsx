import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowUpRight, Check, ChevronRight, CornerDownLeft, RefreshCw, Search, X } from "lucide-react";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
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
      <span className="font-semibold">{title.slice(idx, idx + q.length)}</span>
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
  const prevAccountRef = useRef<string | null>(accountKey);
  const savedScrollYRef = useRef(0);
  const prevFocusRef = useRef<HTMLElement | null>(null);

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

  const openSearch = useCallback(() => {
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) prevFocusRef.current = document.activeElement as HTMLElement | null;
          return !prev;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setScope("all");
      setRemoteLimit(8);
      setRemoteEntries([]);
      setProviderErrors([]);
      setRemoteHasMore(false);
      setActiveIndex(0);
    } else {
      setRecentIds(readRecentSearchIds(accountKey));
    }
  }, [open, accountKey]);

  const isMobileOverlayOpen = open && isMobile;

  useEffect(() => {
    if (!isMobileOverlayOpen) return;
    savedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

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
      document.body.style.overflow = prevOverflow;
      setVvHeight(null);
      setVvTop(0);
      window.scrollTo(0, savedScrollYRef.current);
      prevFocusRef.current?.focus?.();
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
        onNavigate(entry.route, entry.external);
      }
      setOpen(false);
    },
    [onNavigate, accountKey],
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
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
      className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[var(--divider)] shrink-0"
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
              "px-2.5 h-7 rounded-full text-[12px] leading-[16px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
              selected
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)]",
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
          className="rounded-[12px] border border-[var(--border)] bg-[var(--input)] px-3 py-2 flex items-center justify-between gap-2 text-[12px] text-[var(--secondary)]"
        >
          <span>
            Не удалось загрузить: {providerErrors.map((e) => e.label).join(", ")}
          </span>
          <button
            type="button"
            onClick={() => setRetryToken((prev) => prev + 1)}
            className="inline-flex items-center gap-1 text-[var(--accent-ink)] font-medium hover:underline cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Повторить
          </button>
        </div>
      )}

      {groupedResults.length === 0 ? (
        <div className="py-10 text-center text-[14px] text-[var(--muted)]">
          {loadingRemote ? (
            <span className="inline-flex items-center gap-2">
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
            <div className="flex items-center justify-between px-2 pt-2 pb-1.5">
              <span className="text-[12px] leading-[18px] font-medium text-[var(--muted)]">
                {group.label}
              </span>
              {group.id === "recent" && accountKey && (
                <button
                  type="button"
                  onClick={() => {
                    clearRecentSearchIds(accountKey);
                    setRecentIds([]);
                  }}
                  className="text-[11px] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  Очистить историю
                </button>
              )}
            </div>
            <div className="space-y-0.5">
              {group.items.map((entry) => {
                runningIndex += 1;
                const idx = runningIndex;
                const isActive = idx === activeIndex;
                const isCurrentTheme =
                  (entry.id === "theme:light" && theme === "light") ||
                  (entry.id === "theme:dark" && theme === "dark") ||
                  (entry.id === "theme:system" && theme === "system");
                return (
                  <div key={entry.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeEntry(entry)}
                      className={cn(
                        "flex-1 min-w-0 flex items-center gap-3 min-h-[44px] px-2.5 py-2 rounded-[12px] text-left transition-colors cursor-pointer",
                        isActive ? "bg-[var(--input)]" : "hover:bg-[var(--input)]/70",
                      )}
                    >
                      <span className="w-8 h-8 rounded-[9px] bg-[var(--accent-soft)] text-[var(--accent-ink)] inline-flex items-center justify-center shrink-0">
                        {entry.icon}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[14px] leading-[20px] text-[var(--text)] truncate">
                          {renderHighlightedTitle(entry.title, query)}
                        </span>
                        {(entry.subtitle || entry.context) && (
                          <span className="block text-[12px] leading-[16px] text-[var(--muted)] truncate">
                            {[entry.subtitle, entry.context].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </span>
                      {isCurrentTheme ? (
                        <Check className="w-4 h-4 text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
                      ) : entry.external ? (
                        <ArrowUpRight className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {entry.secondaryAction && (
                      <button
                        type="button"
                        aria-label={entry.secondaryAction.label}
                        title={entry.secondaryAction.label}
                        onClick={() => {
                          entry.secondaryAction?.onSelect();
                          setOpen(false);
                        }}
                        className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--accent-ink)] cursor-pointer shrink-0"
                      >
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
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
        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => setRemoteLimit((prev) => prev + 8)}
            className="text-[13px] font-medium text-[var(--accent-ink)] hover:underline px-3 py-1.5 cursor-pointer"
          >
            Показать остальные результаты
          </button>
        </div>
      )}
    </>
  );

  return (
    <GlobalSearchContext.Provider value={{ open, isMobileOverlayOpen, setOpen, openSearch }}>
      {children}

      {isMobileOverlayOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Глобальный поиск"
            onKeyDown={handleKeyDown}
            style={{
              top: `${vvTop}px`,
              height: vvHeight ? `${vvHeight}px` : "100dvh",
            }}
            className="fixed inset-x-0 z-[var(--z-dialog)] orb-canvas bg-[var(--bg)] text-[var(--text)] flex flex-col pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]"
          >
            <div className="px-3 py-2.5 border-b border-[var(--divider)] flex items-center gap-2 shrink-0">
              <div className="flex-1 min-w-0 flex items-center gap-2 h-11 rounded-[12px] bg-[var(--input)] px-3">
                <Search className="w-[18px] h-[18px] text-[var(--muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={mobileInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Поиск по приложению"
                  className="flex-1 min-w-0 bg-transparent text-[16px] leading-[22px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Очистить"
                    onClick={() => setQuery("")}
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[44px] px-2.5 text-[14px] font-medium text-[var(--accent-ink)] cursor-pointer shrink-0"
              >
                Отмена
              </button>
            </div>

            <div className="px-3 pt-2 shrink-0">{renderCategories}</div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-2 space-y-3">
              {renderResults}
            </div>
          </div>,
          document.body,
        )}

      <DialogPrimitive.Root open={open && !isMobile} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="modal-overlay" />
          <div className="modal-positioner !items-start pt-[5vh] md:pt-[10vh]">
            <DialogPrimitive.Content
              aria-label="Глобальный поиск"
              onKeyDown={handleKeyDown}
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                inputRef.current?.focus();
              }}
              className="modal-panel !w-[min(600px,calc(100vw-24px))] !p-4 !max-h-[min(620px,80dvh)]"
            >
              <DialogPrimitive.Title className="sr-only">
                Поиск по приложению
              </DialogPrimitive.Title>
              <div className="flex items-center gap-3 min-h-[52px] pb-3 border-b border-[var(--divider)]">
                <Search className="w-5 h-5 text-[var(--muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Найти страницу, настройку, сервис, событие или уведомление"
                  className="flex-1 min-w-0 bg-transparent text-[16px] leading-[24px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-[12px] text-[var(--muted)] hover:text-[var(--text)] px-2 py-1 rounded-md cursor-pointer"
                  >
                    Очистить
                  </button>
                )}
                <DialogPrimitive.Close
                  aria-label="Закрыть поиск"
                  className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              <div className="pt-2.5 shrink-0">{renderCategories}</div>

              <div className="command-results orb-scrollbar flex-1 min-h-0 py-2 space-y-3">
                {renderResults}
              </div>

              <div className="hidden md:flex items-center justify-between pt-2.5 border-t border-[var(--divider)] text-[12px] text-[var(--muted)] shrink-0">
                <span className="inline-flex items-center gap-2">
                  <span>↑ ↓ Выбрать</span>
                  <span className="inline-flex items-center gap-1">
                    <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" /> Открыть
                  </span>
                  <span>Esc Закрыть</span>
                </span>
                {loadingRemote && (
                  <span className="inline-flex items-center gap-1.5">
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
