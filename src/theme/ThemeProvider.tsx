import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { applyAccentTokensToDom, normalizeHexColor } from "./accent";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type Density = "compact" | "normal" | "comfortable" | "wide";
export type SyncPhase = "idle" | "saved" | "saving" | "offlinePending" | "conflict" | "error";

const THEME_STORAGE_KEY = "orbit_theme";
const ACCENT_STORAGE_KEY = "orbit_accent";
const ACCOUNT_KEY = "orbit_active_account";
const DENSITY_KEY = "orbit_density";
const GLASS_KEY = "orbit_glass";
const ANIMATIONS_KEY = "orbit_animations";
const SIDEBAR_KEY = "orbit_sidebar_collapsed";
const BROADCAST_CHANNEL = "orbital_appearance";

export interface ThemeSyncStatus {
  phase: SyncPhase;
  pending: boolean;
  offlinePending: boolean;
  conflict: boolean;
  error: string | null;
  revision: number | null;
  retry?: () => void;
  cancel?: () => void;
}

export interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  accentColor: string | null;
  density: Density;
  glassEffects: boolean;
  animations: boolean;
  sidebarCollapsed: boolean;
  syncStatus: ThemeSyncStatus;
  setTheme: (next: ThemeMode) => void;
  setThemeMode: (next: ThemeMode) => void;
  setAccentColor: (next: string | null) => void;
  toggleTheme: () => void;
  setDensity: (next: Density) => void;
  setGlassEffects: (next: boolean) => void;
  setAnimations: (next: boolean) => void;
  setSidebarCollapsed: (next: boolean) => void;
  applyServerTheme: (
    mode: ThemeMode,
    revision?: number | null,
    accentColor?: string | null,
  ) => void;
  setSyncStatus: (status: Partial<ThemeSyncStatus>) => void;
  setAccountId: (accountId: string | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function storageScope(accountId: string | null): string {
  return accountId || "default";
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

function resolveThemeMode(mode: ThemeMode): ResolvedTheme {
  if (mode === "light" || mode === "dark") {
    return mode;
  }
  return getSystemTheme();
}

function readStoredTheme(accountId: string | null, fallback: ThemeMode = "system"): ThemeMode {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`${THEME_STORAGE_KEY}:${storageScope(accountId)}`);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeStoredTheme(mode: ThemeMode, accountId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${THEME_STORAGE_KEY}:${storageScope(accountId)}`, mode);
  } catch {
    // ignore storage errors
  }
}

function readStoredAccent(accountId: string | null, fallback: string | null = null): string | null {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`${ACCENT_STORAGE_KEY}:${storageScope(accountId)}`);
    return raw ? normalizeHexColor(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredAccent(accent: string | null, accountId: string | null): void {
  if (typeof window === "undefined") return;
  const key = `${ACCENT_STORAGE_KEY}:${storageScope(accountId)}`;
  try {
    if (accent === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, accent);
    }
  } catch {
    // ignore storage errors
  }
}

function readStoredDensity(fallback: Density = "normal"): Density {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(DENSITY_KEY);
    if (raw === "compact" || raw === "normal" || raw === "comfortable" || raw === "wide") return raw;
  } catch {
    // ignore
  }
  return fallback;
}

function readStoredBool(key: string, defaultVal: boolean): boolean {
  if (typeof window === "undefined") return defaultVal;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === "on" || raw === "true") return true;
    if (raw === "off" || raw === "false") return false;
  } catch {
    // ignore
  }
  return defaultVal;
}

function applyAppearanceToDom(
  mode: ThemeMode,
  resolved: ResolvedTheme,
  density: Density,
  glassEffects: boolean,
  animations: boolean,
  manageThemeColor = true,
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-theme-mode", mode);
  root.setAttribute("data-density", density);
  root.setAttribute("data-glass", glassEffects ? "on" : "off");
  root.setAttribute("data-animations", animations ? "on" : "off");
  root.style.colorScheme = resolved;
  if (manageThemeColor) {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const owner = metaTheme?.getAttribute("data-managed-by");
    if (metaTheme && (!owner || owner === "orbitui")) {
      metaTheme.setAttribute("data-managed-by", "orbitui");
      metaTheme.setAttribute("content", resolved === "dark" ? "#191a1d" : "#e8ebf0");
    }
  }
}

/**
 * Public contract for applications and Foundation to manage `<meta name="theme-color">`
 * without OrbitUI's ThemeProvider overwriting it on theme/appearance changes.
 */
export function setDocumentThemeColor(
  color: string | null,
  managedBy = "app",
): void {
  if (typeof document === "undefined") return;
  let metaTheme = document.querySelector('meta[name="theme-color"]');
  if (color === null) {
    if (metaTheme && metaTheme.getAttribute("data-managed-by") === managedBy) {
      metaTheme.removeAttribute("data-managed-by");
    }
    return;
  }
  if (!metaTheme) {
    metaTheme = document.createElement("meta");
    metaTheme.setAttribute("name", "theme-color");
    document.head.appendChild(metaTheme);
  }
  metaTheme.setAttribute("data-managed-by", managedBy);
  metaTheme.setAttribute("content", color);
}

export interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: ThemeMode;
  defaultAccentColor?: string | null;
  defaultDensity?: Density;
  defaultGlassEffects?: boolean;
  defaultAnimations?: boolean;
  defaultSidebarCollapsed?: boolean;
  /** Set false when the host app/Foundation owns `<meta name="theme-color">`. */
  manageThemeColor?: boolean;
  onUserThemeChange?: (mode: ThemeMode) => void;
  onUserAccentChange?: (accent: string | null) => void;
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultAccentColor = null,
  defaultDensity = "normal",
  defaultGlassEffects = true,
  defaultAnimations = true,
  defaultSidebarCollapsed = true,
  manageThemeColor = true,
  onUserThemeChange,
  onUserAccentChange,
}: ThemeProviderProps) {
  const [accountId, setAccountIdState] = useState<string | null>(() => {
    try {
      return typeof window !== "undefined" ? window.localStorage.getItem(ACCOUNT_KEY) : null;
    } catch {
      return null;
    }
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => readStoredTheme(accountId, defaultTheme));
  const [accentColor, setAccentColorState] = useState<string | null>(() =>
    readStoredAccent(accountId, defaultAccentColor),
  );
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveThemeMode(readStoredTheme(accountId, defaultTheme)),
  );
  const [density, setDensityState] = useState<Density>(() => readStoredDensity(defaultDensity));
  const [glassEffects, setGlassEffectsState] = useState<boolean>(() =>
    readStoredBool(GLASS_KEY, defaultGlassEffects),
  );
  const [animations, setAnimationsState] = useState<boolean>(() =>
    readStoredBool(ANIMATIONS_KEY, defaultAnimations),
  );
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() =>
    readStoredBool(SIDEBAR_KEY, defaultSidebarCollapsed),
  );
  const [syncStatus, setSyncStatusState] = useState<ThemeSyncStatus>({
    phase: "idle",
    pending: false,
    offlinePending: false,
    conflict: false,
    error: null,
    revision: null,
  });

  const onUserThemeChangeRef = useRef(onUserThemeChange);
  onUserThemeChangeRef.current = onUserThemeChange;

  const onUserAccentChangeRef = useRef(onUserAccentChange);
  onUserAccentChangeRef.current = onUserAccentChange;

  const accountIdRef = useRef(accountId);
  accountIdRef.current = accountId;

  useEffect(() => {
    const nextResolved = resolveThemeMode(theme);
    setResolvedTheme(nextResolved);
    applyAppearanceToDom(theme, nextResolved, density, glassEffects, animations, manageThemeColor);
    applyAccentTokensToDom(accentColor, nextResolved);
  }, [theme, accentColor, density, glassEffects, animations, manageThemeColor]);

  useEffect(() => {
    if (theme !== "system" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      const updated: ResolvedTheme = mq.matches ? "dark" : "light";
      setResolvedTheme(updated);
      applyAppearanceToDom("system", updated, density, glassEffects, animations, manageThemeColor);
      applyAccentTokensToDom(accentColor, updated);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [theme, accentColor, density, glassEffects, animations, manageThemeColor]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel === "function") {
      bc = new BroadcastChannel(BROADCAST_CHANNEL);
      bc.onmessage = (event) => {
        const data = event.data as {
          type?: string;
          theme?: ThemeMode;
          accentColor?: string | null;
          accountId?: string | null;
        } | null;
        if (!data || storageScope(data.accountId ?? null) !== storageScope(accountIdRef.current)) return;
        if (data.type === "theme" && (data.theme === "light" || data.theme === "dark" || data.theme === "system")) {
          setThemeState(data.theme);
          writeStoredTheme(data.theme, accountIdRef.current);
        } else if (data.type === "accent") {
          const normalized = data.accentColor ? normalizeHexColor(data.accentColor) : null;
          setAccentColorState(normalized);
          writeStoredAccent(normalized, accountIdRef.current);
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      const scope = storageScope(accountIdRef.current);
      if (e.key === `${THEME_STORAGE_KEY}:${scope}`) {
        if (e.newValue === "light" || e.newValue === "dark" || e.newValue === "system") {
          setThemeState(e.newValue);
        }
      } else if (e.key === `${ACCENT_STORAGE_KEY}:${scope}`) {
        const normalized = e.newValue ? normalizeHexColor(e.newValue) : null;
        setAccentColorState(normalized);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      bc?.close();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const broadcastTheme = useCallback((next: ThemeMode) => {
    if (typeof BroadcastChannel === "function") {
      try {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL);
        bc.postMessage({ type: "theme", theme: next, accountId: accountIdRef.current });
        bc.close();
      } catch {
        // ignore
      }
    }
  }, []);

  const broadcastAccent = useCallback((next: string | null) => {
    if (typeof BroadcastChannel === "function") {
      try {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL);
        bc.postMessage({ type: "accent", accentColor: next, accountId: accountIdRef.current });
        bc.close();
      } catch {
        // ignore
      }
    }
  }, []);

  const setThemeMode = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      writeStoredTheme(next, accountIdRef.current);
      broadcastTheme(next);
      onUserThemeChangeRef.current?.(next);
    },
    [broadcastTheme],
  );

  const setAccentColor = useCallback(
    (next: string | null) => {
      const normalized = next ? normalizeHexColor(next) : null;
      if (next !== null && normalized === null) return;
      setAccentColorState(normalized);
      writeStoredAccent(normalized, accountIdRef.current);
      broadcastAccent(normalized);
      onUserAccentChangeRef.current?.(normalized);
    },
    [broadcastAccent],
  );

  const applyServerTheme = useCallback(
    (
      mode: ThemeMode,
      revision?: number | null,
      serverAccent?: string | null,
    ) => {
      setThemeState(mode);
      writeStoredTheme(mode, accountIdRef.current);
      broadcastTheme(mode);
      if (serverAccent !== undefined) {
        const normalized = serverAccent ? normalizeHexColor(serverAccent) : null;
        setAccentColorState(normalized);
        writeStoredAccent(normalized, accountIdRef.current);
        broadcastAccent(normalized);
      }
      if (revision !== undefined) {
        setSyncStatusState((prev) => ({ ...prev, revision, error: null, offlinePending: false }));
      }
    },
    [broadcastTheme, broadcastAccent],
  );

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = resolveThemeMode(theme) === "dark" ? "light" : "dark";
    setThemeMode(next);
  }, [theme, setThemeMode]);

  const setDensity = useCallback((next: Density) => {
    setDensityState(next);
    try {
      window.localStorage.setItem(DENSITY_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const setGlassEffects = useCallback((next: boolean) => {
    setGlassEffectsState(next);
    try {
      window.localStorage.setItem(GLASS_KEY, next ? "on" : "off");
    } catch {
      // ignore
    }
  }, []);

  const setAnimations = useCallback((next: boolean) => {
    setAnimationsState(next);
    try {
      window.localStorage.setItem(ANIMATIONS_KEY, next ? "on" : "off");
    } catch {
      // ignore
    }
  }, []);

  const setSidebarCollapsed = useCallback((next: boolean) => {
    setSidebarCollapsedState(next);
    try {
      window.localStorage.setItem(SIDEBAR_KEY, next ? "true" : "false");
    } catch {
      // ignore
    }
  }, []);

  const setSyncStatus = useCallback((partial: Partial<ThemeSyncStatus>) => {
    setSyncStatusState((prev) => ({ ...prev, ...partial }));
  }, []);

  const setAccountId = useCallback((nextId: string | null) => {
    const prevId = accountIdRef.current;
    if (prevId && nextId === null) {
      try {
        window.localStorage.removeItem(`${THEME_STORAGE_KEY}:${prevId}`);
        window.localStorage.removeItem(`${ACCENT_STORAGE_KEY}:${prevId}`);
        window.localStorage.removeItem(ACCOUNT_KEY);
      } catch {
        // ignore
      }
      setThemeState("system");
      setAccentColorState(null);
      setSyncStatusState({
        phase: "idle",
        pending: false,
        offlinePending: false,
        conflict: false,
        error: null,
        revision: null,
      });
    } else if (nextId) {
      try {
        window.localStorage.setItem(ACCOUNT_KEY, nextId);
      } catch {
        // ignore
      }
      if (prevId !== nextId) {
        setThemeState(readStoredTheme(nextId));
        setAccentColorState(readStoredAccent(nextId));
      }
    }
    setAccountIdState(nextId);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        accentColor,
        density,
        glassEffects,
        animations,
        sidebarCollapsed,
        syncStatus,
        setTheme: setThemeMode,
        setThemeMode,
        setAccentColor,
        toggleTheme,
        setDensity,
        setGlassEffects,
        setAnimations,
        setSidebarCollapsed,
        applyServerTheme,
        setSyncStatus,
        setAccountId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useOptionalTheme(): ThemeContextValue | null {
  return useContext(ThemeContext);
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
