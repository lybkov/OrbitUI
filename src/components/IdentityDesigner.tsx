import { RotateCcw, Upload } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import {
  APP_IDENTITY_ICON_CATALOG,
  APP_IDENTITY_ICON_CATEGORIES,
  APP_IDENTITY_ICON_NAMES,
  ICON_COLOR_PALETTES,
  ICON_PRESETS,
  getAppIdentityIcon,
  type IconCategoryId,
  type IconColorPalette,
  type IconPresetId,
} from "./AppIdentity";
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT_COLOR,
  deriveAccentTokens,
  normalizeHexColor,
} from "../theme/accent";
import { useOptionalTheme } from "../theme/ThemeProvider";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { ColorPicker } from "./ColorPicker";
import { Input } from "./Input";
import { Inline, Stack } from "./Layout";
import { SearchInput } from "./SearchInput";
import { SegmentedControl } from "./SegmentedControl";
import { Switch } from "./Switch";

export interface IconComposition {
  source: "library" | "initials" | "svg" | "png";
  symbol: string;
  foreground: string;
  background: string;
  background_end: string;
  fill: "solid" | "transparent" | "linear" | "radial";
  angle: number;
  size: number;
  stroke_width: number;
  radius: number;
  padding: number;
  scale: number;
  position_x: number;
  position_y: number;
  upload_id: string | null;
  gradient_cx?: number;
  gradient_cy?: number;
  font_weight?: 400 | 500 | 600 | 700;
  preset?: IconPresetId | null;
}

export type IdentityThemeMode = "light" | "dark";
export type AccentSyncMode = "synced" | "independent";

export interface IdentityThemeIcons {
  light: IconComposition;
  dark: IconComposition;
}

export interface IdentityAccentConfig {
  mode: AccentSyncMode;
  color: string | null;
}

export interface IdentityDesignerProps {
  value: IconComposition;
  onChange: (value: IconComposition) => void;
  onUpload: (file: File) => Promise<{ id: string; preview?: string }>;
  disabled?: boolean;
  previewUrl?: string;
  appName?: string;
  /** Optional dual-theme icon map for unified light/dark editing. */
  themeIcons?: IdentityThemeIcons;
  onThemeIconsChange?: (next: IdentityThemeIcons) => void;
  /** Sync edits across both light and dark themes. */
  syncThemes?: boolean;
  onSyncThemesChange?: (sync: boolean) => void;
  /** Currently edited theme tab; defaults to active app theme. */
  activeTheme?: IdentityThemeMode;
  onActiveThemeChange?: (theme: IdentityThemeMode) => void;
  /** Optional interface accent configuration (synced with icon primary or independent). */
  accentConfig?: IdentityAccentConfig;
  onAccentConfigChange?: (next: IdentityAccentConfig) => void;
  lightPreviewUrl?: string;
  darkPreviewUrl?: string;
}

export function createDefaultEcosystemIcon(
  symbol = "layers",
  paletteId = "turquoise",
): IconComposition {
  const palette =
    ICON_COLOR_PALETTES.find((entry) => entry.id === paletteId) ?? ICON_COLOR_PALETTES[0]!;
  return {
    source: "library",
    symbol,
    foreground: "#FFFFFF",
    background: palette.primary,
    background_end: palette.secondary,
    fill: "linear",
    angle: 145,
    size: 52,
    stroke_width: 2,
    radius: 24,
    padding: 12,
    scale: 1,
    position_x: 50,
    position_y: 50,
    upload_id: null,
    gradient_cx: 50,
    gradient_cy: 50,
    font_weight: 700,
    preset: "ecosystem",
  };
}

export function applyIconPreset(
  presetId: IconPresetId,
  current: IconComposition,
  palette?: IconColorPalette,
  appName = "App",
): IconComposition {
  const activePalette =
    palette ??
    ICON_COLOR_PALETTES.find(
      (p) =>
        p.primary.toLowerCase() === current.background.toLowerCase() &&
        p.secondary.toLowerCase() === current.background_end.toLowerCase(),
    ) ??
    ICON_COLOR_PALETTES[0]!;
  const librarySymbol =
    current.source === "library" && getAppIdentityIcon(current.symbol)
      ? current.symbol
      : (APP_IDENTITY_ICON_NAMES[0] ?? "layers");
  const monogram =
    current.source === "initials" && current.symbol.trim()
      ? current.symbol.trim().slice(0, 3)
      : (appName.trim().match(/[\p{L}\p{N}]/u)?.[0] ?? "A").toUpperCase();

  if (presetId === "solid") {
    return {
      ...current,
      source: current.source === "initials" ? "library" : current.source,
      symbol: current.source === "initials" ? librarySymbol : current.symbol,
      fill: "solid",
      background: activePalette.primary,
      background_end: activePalette.secondary,
      foreground: "#FFFFFF",
      radius: 24,
      size: 52,
      scale: 1,
      padding: 12,
      position_x: 50,
      position_y: 50,
      stroke_width: 2,
      preset: "solid",
    };
  }
  if (presetId === "minimal") {
    return {
      ...current,
      source: current.source === "initials" ? "library" : current.source,
      symbol: current.source === "initials" ? librarySymbol : current.symbol,
      fill: "transparent",
      background: activePalette.primary,
      background_end: activePalette.secondary,
      foreground: activePalette.primary,
      radius: 24,
      size: 62,
      scale: 1,
      padding: 8,
      position_x: 50,
      position_y: 50,
      stroke_width: 2,
      preset: "minimal",
    };
  }
  if (presetId === "monogram") {
    return {
      ...current,
      source: "initials",
      symbol: monogram,
      fill: "linear",
      angle: 145,
      background: activePalette.primary,
      background_end: activePalette.secondary,
      foreground: "#FFFFFF",
      radius: 24,
      size: 56,
      scale: 1,
      padding: 12,
      position_x: 50,
      position_y: 50,
      font_weight: 700,
      gradient_cx: 50,
      gradient_cy: 50,
      preset: "monogram",
    };
  }
  return {
    ...createDefaultEcosystemIcon(librarySymbol, activePalette.id),
    source: current.source === "svg" || current.source === "png" ? current.source : "library",
    symbol: current.source === "svg" || current.source === "png" ? current.symbol : librarySymbol,
    upload_id: current.source === "svg" || current.source === "png" ? current.upload_id : null,
  };
}

export function IdentityIconPreview({
  value,
  size = 96,
  src,
  maskable = false,
  className,
}: {
  value: IconComposition;
  size?: number;
  src?: string;
  maskable?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const Icon = getAppIdentityIcon(value.symbol);
  const extent = Math.min(
    value.size * value.scale,
    100 - value.padding * 2,
    maskable ? 80 / Math.SQRT2 : 100,
  );
  const half = extent / 2;
  let x: number;
  let y: number;
  if (maskable) {
    const offset = Math.max(0, 40 - extent / Math.SQRT2);
    x = Math.max(50 - offset, Math.min(50 + offset, value.position_x));
    y = Math.max(50 - offset, Math.min(50 + offset, value.position_y));
    const distance = Math.hypot(x - 50, y - 50);
    if (distance > offset && distance > 0) {
      x = 50 + ((x - 50) * offset) / distance;
      y = 50 + ((y - 50) * offset) / distance;
    }
  } else {
    x = Math.max(half, Math.min(100 - half, value.position_x));
    y = Math.max(half, Math.min(100 - half, value.position_y));
  }
  const cx = `${value.gradient_cx ?? 50}%`;
  const cy = `${value.gradient_cy ?? 50}%`;
  const fontWeight = value.font_weight ?? 700;
  const textFontSize = value.symbol.length > 2 ? 36 : value.symbol.length === 2 ? 52 : 64;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Предпросмотр иконки"
      className={cn("orb:shrink-0 orb:block", className)}
    >
      <defs>
        {value.fill === "radial" ? (
          <radialGradient id={id} cx={cx} cy={cy} r="70%">
            <stop stopColor={value.background} />
            <stop offset="1" stopColor={value.background_end} />
          </radialGradient>
        ) : (
          <linearGradient id={id} gradientTransform={`rotate(${value.angle} .5 .5)`}>
            <stop stopColor={value.background} />
            <stop offset="1" stopColor={value.background_end} />
          </linearGradient>
        )}
      </defs>
      <rect
        width="100"
        height="100"
        rx={maskable ? 0 : value.radius}
        fill={
          value.fill === "transparent" && !maskable
            ? "none"
            : value.fill === "linear" || value.fill === "radial"
              ? `url(#${id})`
              : value.background
        }
      />
      <svg x={x - half} y={y - half} width={extent} height={extent} viewBox="0 0 100 100">
        {value.source === "library" && Icon ? (
          <Icon width="100" height="100" color={value.foreground} strokeWidth={value.stroke_width} />
        ) : null}
        {value.source === "initials" ? (
          <text
            x="50"
            y="50"
            textAnchor="middle"
            dominantBaseline="central"
            fill={value.foreground}
            fontWeight={fontWeight}
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fontSize={textFontSize}
          >
            {value.symbol}
          </text>
        ) : null}
        {(value.source === "png" || value.source === "svg") && src ? (
          <image href={src} width="100" height="100" preserveAspectRatio="xMidYMid meet" />
        ) : null}
      </svg>
    </svg>
  );
}

function RangeSliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="orb:flex orb:flex-col orb:gap-1.5">
      <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
        <label htmlFor={id} className="orb:text-xs orb:font-medium orb:text-[var(--secondary)]">
          {label}
        </label>
        <span className="orb:text-xs orb:font-mono orb:text-[var(--muted)] tabular-nums">
          {step < 1 ? value.toFixed(1) : Math.round(value)}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="orb:w-full orb:accent-[var(--accent-solid)] orb:cursor-pointer"
      />
    </div>
  );
}

const ICON_BATCH_SIZE = 36;

export function IdentityDesigner({
  value,
  onChange,
  onUpload,
  disabled,
  previewUrl,
  appName = "Приложение",
  themeIcons,
  onThemeIconsChange,
  syncThemes,
  onSyncThemesChange,
  activeTheme,
  onActiveThemeChange,
  accentConfig,
  onAccentConfigChange,
  lightPreviewUrl,
  darkPreviewUrl,
}: IdentityDesignerProps) {
  const fieldId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const optionalTheme = useOptionalTheme();
  const [internalTheme, setInternalTheme] = useState<IdentityThemeMode>(
    () => activeTheme ?? optionalTheme?.resolvedTheme ?? "light",
  );
  const [internalSyncThemes, setInternalSyncThemes] = useState<boolean>(true);
  const [preview, setPreview] = useState<{ id: string; url?: string }>();
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const [iconQuery, setIconQuery] = useState("");
  const [iconCategory, setIconCategory] = useState<"all" | IconCategoryId>("all");
  const [visibleCount, setVisibleCount] = useState(ICON_BATCH_SIZE);

  const editingTheme: IdentityThemeMode = activeTheme ?? internalTheme;
  const setEditingTheme = (next: IdentityThemeMode) => {
    setInternalTheme(next);
    onActiveThemeChange?.(next);
  };

  const isDualThemeMode = Boolean(themeIcons && onThemeIconsChange);
  const effectiveSyncThemes = syncThemes ?? internalSyncThemes;
  const setEffectiveSyncThemes = (next: boolean) => {
    setInternalSyncThemes(next);
    onSyncThemesChange?.(next);
    if (next && themeIcons && onThemeIconsChange) {
      const sourceIcon = themeIcons[editingTheme];
      onThemeIconsChange({ light: sourceIcon, dark: sourceIcon });
    }
  };

  const activeValue: IconComposition = isDualThemeMode
    ? themeIcons![editingTheme]
    : value;

  const emitChange = (nextIcon: IconComposition) => {
    if (isDualThemeMode && themeIcons && onThemeIconsChange) {
      if (effectiveSyncThemes) {
        onThemeIconsChange({ light: nextIcon, dark: nextIcon });
      } else {
        onThemeIconsChange({ ...themeIcons, [editingTheme]: nextIcon });
      }
      if (accentConfig?.mode === "synced" && onAccentConfigChange) {
        onAccentConfigChange({
          mode: "synced",
          color: normalizeHexColor(nextIcon.background) ?? nextIcon.background,
        });
      }
      return;
    }
    onChange(nextIcon);
    if (accentConfig?.mode === "synced" && onAccentConfigChange) {
      onAccentConfigChange({
        mode: "synced",
        color: normalizeHexColor(nextIcon.background) ?? nextIcon.background,
      });
    }
  };

  const themePreviewUrl =
    editingTheme === "dark" ? (darkPreviewUrl ?? previewUrl) : (lightPreviewUrl ?? previewUrl);
  const resolvedSrc = preview?.id === activeValue.upload_id ? preview.url : themePreviewUrl;
  const activePreset: IconPresetId =
    activeValue.preset ??
    (activeValue.source === "initials"
      ? "monogram"
      : activeValue.fill === "transparent"
        ? "minimal"
        : activeValue.fill === "solid"
          ? "solid"
          : "ecosystem");

  const change = <K extends keyof IconComposition>(key: K, next: IconComposition[K]) =>
    emitChange({ ...activeValue, [key]: next });

  const effectiveAccentHex = useMemo(() => {
    if (accentConfig?.mode === "synced") {
      return normalizeHexColor(activeValue.background) ?? DEFAULT_ACCENT_COLOR;
    }
    if (accentConfig?.color) {
      return normalizeHexColor(accentConfig.color) ?? DEFAULT_ACCENT_COLOR;
    }
    return normalizeHexColor(activeValue.background) ?? DEFAULT_ACCENT_COLOR;
  }, [accentConfig, activeValue.background]);

  const previewAccentTokens = useMemo(
    () => deriveAccentTokens(effectiveAccentHex, editingTheme),
    [effectiveAccentHex, editingTheme],
  );

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    return APP_IDENTITY_ICON_CATALOG.filter((entry) => {
      if (iconCategory !== "all" && entry.category !== iconCategory) return false;
      if (!q) return true;
      return entry.keywords.some((kw) => kw.includes(q)) || entry.label.toLowerCase().includes(q);
    });
  }, [iconCategory, iconQuery]);

  const visibleIcons = filteredIcons.slice(0, visibleCount);

  async function upload(file?: File) {
    if (!file) return;
    setError(undefined);
    setUploading(true);
    try {
      if (file.size > 512 * 1024 || !["image/png", "image/svg+xml"].includes(file.type)) {
        throw new Error("Допустимы SVG и PNG до 512 КБ");
      }
      const result = await onUpload(file);
      setPreview({ id: result.id, url: result.preview });
      emitChange({
        ...activeValue,
        source: file.type === "image/png" ? "png" : "svg",
        upload_id: result.id,
      });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Не удалось загрузить изображение");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] orb:gap-5 orb:items-start">
      {/* Left column: Sticky multi-context preview */}
      <div className="orb:lg:sticky orb:lg:top-24 orb:flex orb:flex-col orb:gap-4 orb:min-w-0">
        <Card>
          <Stack gap="md">
            <div className="orb:flex orb:items-center orb:justify-between">
              <span className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">Предпросмотр</span>
              <span className="orb:text-xs orb:text-[var(--muted)]">1:1 · Мгновенное обновление</span>
            </div>

            {/* Large main preview */}
            <div
              className={cn(
                "orb:flex orb:items-center orb:justify-center orb:rounded-[18px] orb:p-6 orb:border",
                editingTheme === "dark"
                  ? "orb:bg-[#0F172A] orb:border-white/10"
                  : "orb:bg-[var(--input)] orb:border-[var(--border)]",
              )}
            >
              <IdentityIconPreview value={activeValue} size={144} src={resolvedSrc} />
            </div>

            {accentConfig ? (
              <div
                className={cn(
                  "orb:rounded-[14px] orb:p-3 orb:border orb:flex orb:items-center orb:justify-between orb:gap-2",
                  editingTheme === "dark"
                    ? "orb:bg-[#191a1d] orb:border-white/10 orb:text-[#F8FAFC]"
                    : "orb:bg-white orb:border-black/10 orb:text-[#0F172A]",
                )}
              >
                <span
                  className="orb:inline-flex orb:items-center orb:rounded-[10px] orb:px-3 orb:py-1.5 orb:text-xs orb:font-semibold"
                  style={{
                    backgroundColor: previewAccentTokens.accentSolid,
                    color: previewAccentTokens.onAccent,
                  }}
                >
                  Основная кнопка
                </span>
                <span
                  className="orb:inline-flex orb:items-center orb:rounded-[10px] orb:px-2.5 orb:py-1.5 orb:text-xs orb:font-medium"
                  style={{
                    backgroundColor: previewAccentTokens.accentSoft,
                    color: previewAccentTokens.accentInk,
                  }}
                >
                  Активный элемент
                </span>
              </div>
            ) : null}

            {/* Sizes 16, 32, 48, 64 */}
            <div>
              <div className="orb:text-xs orb:font-medium orb:text-[var(--muted)] orb:mb-2">Размеры</div>
              <div className="orb:flex orb:items-end orb:justify-between orb:gap-3 orb:rounded-[14px] orb:px-3 orb:py-2.5 orb:bg-[var(--input)] orb:border orb:border-[var(--border)]">
                {[16, 32, 48, 64].map((sz) => (
                  <div key={sz} className="orb:flex orb:flex-col orb:items-center orb:gap-1.5">
                    <IdentityIconPreview value={activeValue} size={sz} src={resolvedSrc} />
                    <span className="orb:text-[11px] orb:font-mono orb:text-[var(--muted)]">{sz}px</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Light & Dark environments */}
            <div className="orb:grid orb:grid-cols-2 orb:gap-2.5">
              <div className="orb:rounded-[14px] orb:p-3 orb:bg-white orb:text-[#0F172A] orb:border orb:border-black/10 orb:flex orb:flex-col orb:items-center orb:gap-1.5">
                <IdentityIconPreview
                  value={isDualThemeMode ? themeIcons!.light : activeValue}
                  size={48}
                  src={lightPreviewUrl ?? resolvedSrc}
                />
                <span className="orb:text-[11px] orb:font-medium orb:text-[#475569]">Светлый фон</span>
              </div>
              <div className="orb:rounded-[14px] orb:p-3 orb:bg-[#0F172A] orb:text-[#F8FAFC] orb:border orb:border-white/10 orb:flex orb:flex-col orb:items-center orb:gap-1.5">
                <IdentityIconPreview
                  value={isDualThemeMode ? themeIcons!.dark : activeValue}
                  size={48}
                  src={darkPreviewUrl ?? resolvedSrc}
                />
                <span className="orb:text-[11px] orb:font-medium orb:text-[#94A3B8]">Тёмный фон</span>
              </div>
            </div>

            {/* Context previews: Browser tab, Header, Login, PWA/Maskable */}
            <Stack gap="sm">
              <div className="orb:text-xs orb:font-medium orb:text-[var(--muted)]">В интерфейсе</div>
              <div className="orb:rounded-[12px] orb:px-3 orb:py-2 orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:flex orb:items-center orb:gap-2">
                <IdentityIconPreview value={activeValue} size={16} src={resolvedSrc} />
                <span className="orb:text-xs orb:text-[var(--text)] orb:truncate orb:flex-1">{appName}</span>
                <span className="orb:text-[10px] orb:text-[var(--muted)]">Вкладка</span>
              </div>
              <div className="orb:rounded-[12px] orb:px-3 orb:py-2 orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:flex orb:items-center orb:gap-2.5">
                <IdentityIconPreview value={activeValue} size={28} src={resolvedSrc} />
                <span className="orb:text-sm orb:font-semibold orb:text-[var(--text)] orb:truncate orb:flex-1">{appName}</span>
                <span className="orb:text-[10px] orb:text-[var(--muted)]">Header</span>
              </div>
              <div className="orb:grid orb:grid-cols-2 orb:gap-2.5">
                <div className="orb:rounded-[12px] orb:p-2.5 orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:flex orb:flex-col orb:items-center orb:gap-1.5">
                  <IdentityIconPreview value={activeValue} size={40} src={resolvedSrc} />
                  <span className="orb:text-[11px] orb:text-[var(--secondary)] orb:truncate orb:max-w-full">Вход · {appName}</span>
                </div>
                <div className="orb:rounded-[12px] orb:p-2.5 orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:flex orb:flex-col orb:items-center orb:gap-1.5">
                  <div className="orb:rounded-full orb:overflow-hidden orb:ring-1 orb:ring-[var(--border)]">
                    <IdentityIconPreview value={activeValue} size={40} src={resolvedSrc} maskable />
                  </div>
                  <span className="orb:text-[11px] orb:text-[var(--secondary)]">PWA Maskable</span>
                </div>
              </div>
            </Stack>
          </Stack>
        </Card>
      </div>

      {/* Right column: Editing controls */}
      <Stack gap="card" className="orb:min-w-0">
        {isDualThemeMode ? (
          <Card>
            <Stack gap="sm">
              <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-3">
                <SegmentedControl
                  aria-label="Тема редактируемой иконки"
                  value={editingTheme}
                  onChange={(next) => setEditingTheme(next as IdentityThemeMode)}
                  options={[
                    { id: "light", label: "Светлая тема" },
                    { id: "dark", label: "Тёмная тема" },
                  ]}
                />
                <label className="orb:flex orb:items-center orb:gap-2.5 orb:cursor-pointer">
                  <Switch
                    checked={effectiveSyncThemes}
                    disabled={disabled}
                    onCheckedChange={setEffectiveSyncThemes}
                    aria-label="Единая иконка для обеих тем"
                  />
                  <span className="orb:text-xs orb:font-medium orb:text-[var(--text)]">
                    Единая иконка для обеих тем
                  </span>
                </label>
              </div>
            </Stack>
          </Card>
        ) : null}

        {/* Presets & Ecosystem Palettes */}
        <Card>
          <Stack gap="md">
            <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
              <div>
                <div className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">Стиль и палитра иконки</div>
                <div className="orb:text-xs orb:text-[var(--muted)]">Пропорции и готовые цветовые палитры иконки</div>
              </div>
              <Button
                variant="ghost"
                disabled={disabled}
                onClick={() => emitChange(applyIconPreset(activePreset, activeValue, undefined, appName))}
              >
                <RotateCcw className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
                Восстановить пресет
              </Button>
            </div>

            <SegmentedControl
              aria-label="Пресет иконки"
              value={activePreset}
              onChange={(next) => {
                if (disabled) return;
                emitChange(applyIconPreset(next as IconPresetId, activeValue, undefined, appName));
              }}
              options={ICON_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
            />

            <div>
              <div className="orb:text-xs orb:font-medium orb:text-[var(--secondary)] orb:mb-2">Палитра иконки</div>
              <div className="orb:grid orb:grid-cols-2 orb:sm:grid-cols-4 orb:gap-2">
                {ICON_COLOR_PALETTES.map((palette) => {
                  const selected =
                    activeValue.background.toLowerCase() === palette.primary.toLowerCase() &&
                    activeValue.background_end.toLowerCase() === palette.secondary.toLowerCase();
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() =>
                        emitChange({
                          ...activeValue,
                          background: palette.primary,
                          background_end: palette.secondary,
                          foreground: activeValue.fill === "transparent" ? palette.primary : "#FFFFFF",
                        })
                      }
                      className={cn(
                        "orb:flex orb:items-center orb:gap-2 orb:px-2.5 orb:py-2 orb:rounded-[12px] orb:border orb:text-left orb:transition-colors orb:cursor-pointer",
                        selected
                          ? "orb:border-[var(--accent-solid)] orb:bg-[var(--accent-soft)] orb:text-[var(--text)]"
                          : "orb:border-[var(--border)] orb:bg-[var(--input)] orb:text-[var(--secondary)] orb:hover:text-[var(--text)]",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="orb:w-5 orb:h-5 orb:rounded-full orb:shrink-0 orb:border orb:border-black/10"
                        style={{ backgroundImage: `linear-gradient(145deg, ${palette.primary}, ${palette.secondary})` }}
                      />
                      <span className="orb:text-xs orb:font-medium orb:truncate">{palette.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Stack>
        </Card>

        {/* Symbol source */}
        <Card>
          <Stack gap="md">
            <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
              <div className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">Источник символа</div>
              <SegmentedControl
                aria-label="Источник символа"
                value={activeValue.source}
                onChange={(next) => {
                  if (disabled || uploading) return;
                  const source = next as IconComposition["source"];
                  emitChange({
                    ...activeValue,
                    source,
                    symbol:
                      source === "library"
                        ? getAppIdentityIcon(activeValue.symbol)
                          ? activeValue.symbol
                          : (APP_IDENTITY_ICON_NAMES[0] ?? "layers")
                        : source === "initials"
                          ? activeValue.source === "initials" && activeValue.symbol.trim()
                            ? activeValue.symbol.slice(0, 3)
                            : (appName.trim().match(/[\p{L}\p{N}]/u)?.[0] ?? "F").toUpperCase()
                          : activeValue.symbol,
                  });
                }}
                options={[
                  { id: "library", label: "Библиотека" },
                  { id: "initials", label: "Буквы" },
                  { id: "svg", label: "SVG" },
                  { id: "png", label: "PNG" },
                ]}
              />
            </div>

            {activeValue.source === "library" ? (
              <Stack gap="sm">
                <SearchInput
                  aria-label="Поиск иконки"
                  placeholder="Поиск символа (например: щит, database, ракета)…"
                  value={iconQuery}
                  onChange={(next) => {
                    setIconQuery(next);
                    setVisibleCount(ICON_BATCH_SIZE);
                  }}
                  onClear={() => {
                    setIconQuery("");
                    setVisibleCount(ICON_BATCH_SIZE);
                  }}
                />
                <div className="orb:flex orb:flex-wrap orb:gap-1.5" role="group" aria-label="Категории иконок">
                  <button
                    type="button"
                    aria-pressed={iconCategory === "all"}
                    onClick={() => {
                      setIconCategory("all");
                      setVisibleCount(ICON_BATCH_SIZE);
                    }}
                    className={cn(
                      "orb:px-2.5 orb:py-1 orb:rounded-full orb:text-xs orb:font-medium orb:cursor-pointer orb:transition-colors",
                      iconCategory === "all"
                        ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                        : "orb:bg-[var(--input)] orb:text-[var(--secondary)] orb:hover:text-[var(--text)]",
                    )}
                  >
                    Все ({APP_IDENTITY_ICON_CATALOG.length})
                  </button>
                  {APP_IDENTITY_ICON_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={iconCategory === cat.id}
                      onClick={() => {
                        setIconCategory(cat.id);
                        setVisibleCount(ICON_BATCH_SIZE);
                      }}
                      className={cn(
                        "orb:px-2.5 orb:py-1 orb:rounded-full orb:text-xs orb:font-medium orb:cursor-pointer orb:transition-colors",
                        iconCategory === cat.id
                          ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                          : "orb:bg-[var(--input)] orb:text-[var(--secondary)] orb:hover:text-[var(--text)]",
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {visibleIcons.length === 0 ? (
                  <div className="orb:py-6 orb:text-center orb:text-xs orb:text-[var(--muted)]">
                    Подходящие иконки не найдены
                  </div>
                ) : (
                  <div
                    role="listbox"
                    aria-label="Сетка иконок"
                    className="orb:grid orb:grid-cols-6 orb:sm:grid-cols-9 orb:gap-1.5 orb:max-h-[260px] orb:overflow-y-auto orb:p-1"
                  >
                    {visibleIcons.map((entry) => {
                      const IconComp = entry.icon;
                      const selected = activeValue.symbol === entry.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          aria-label={`${entry.label} (${entry.id})`}
                          title={entry.label}
                          disabled={disabled}
                          onClick={() => change("symbol", entry.id)}
                          className={cn(
                            "orb:h-10 orb:rounded-[10px] orb:flex orb:items-center orb:justify-center orb:border orb:transition-colors orb:cursor-pointer",
                            selected
                              ? "orb:border-[var(--accent-solid)] orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                              : "orb:border-transparent orb:bg-[var(--input)] orb:text-[var(--secondary)] orb:hover:text-[var(--text)] orb:hover:border-[var(--border)]",
                          )}
                        >
                          <IconComp className="orb:w-4 orb:h-4" strokeWidth={1.85} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {filteredIcons.length > visibleCount ? (
                  <div className="orb:flex orb:justify-center">
                    <Button
                      variant="ghost"
                      onClick={() => setVisibleCount((prev) => prev + ICON_BATCH_SIZE)}
                    >
                      Показать ещё ({filteredIcons.length - visibleCount})
                    </Button>
                  </div>
                ) : null}
              </Stack>
            ) : null}

            {activeValue.source === "initials" ? (
              <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-3 orb:items-end">
                <Input
                  id={`${fieldId}-initials`}
                  label="Буквы (1–3 символа)"
                  value={activeValue.symbol}
                  maxLength={3}
                  disabled={disabled}
                  placeholder="Например: ФН или AI"
                  onChange={(e) => change("symbol", e.target.value.slice(0, 3))}
                />
                <div className="orb:flex orb:flex-col orb:gap-1.5">
                  <span className="orb:text-xs orb:font-medium orb:text-[var(--secondary)]">Насыщенность шрифта</span>
                  <SegmentedControl
                    aria-label="Насыщенность шрифта"
                    value={String(activeValue.font_weight ?? 700)}
                    onChange={(w) => change("font_weight", Number(w) as 400 | 500 | 600 | 700)}
                    options={[
                      { id: "400", label: "400" },
                      { id: "500", label: "500" },
                      { id: "600", label: "600" },
                      { id: "700", label: "700" },
                    ]}
                  />
                </div>
              </div>
            ) : null}

            {activeValue.source === "svg" || activeValue.source === "png" ? (
              <div className="orb:flex orb:flex-col orb:gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  aria-label="Загрузить изображение"
                  accept={activeValue.source === "svg" ? "image/svg+xml" : "image/png"}
                  disabled={disabled || uploading}
                  onChange={(e) => {
                    void upload(e.target.files?.[0]);
                  }}
                  className="orb:sr-only"
                />
                <Inline gap="sm">
                  <Button
                    variant="secondary"
                    disabled={disabled || uploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="orb:w-4 orb:h-4" aria-hidden="true" />
                    {uploading
                      ? "Загрузка…"
                      : activeValue.source === "svg"
                        ? "Выбрать SVG-файл (до 512 КБ)"
                        : "Выбрать PNG-файл (до 512 КБ)"}
                  </Button>
                </Inline>
                <span className="orb:text-xs orb:text-[var(--muted)]">
                  Импортируемый файл проверяется и очищается на сервере (без скриптов и внешних ссылок).
                </span>
              </div>
            ) : null}

            {error ? <Alert tone="danger">{error}</Alert> : null}
          </Stack>
        </Card>

        {/* Background & Colors */}
        <Card>
          <Stack gap="md">
            <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
              <div className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">Фон и цвета</div>
              <SegmentedControl
                aria-label="Тип фона"
                value={activeValue.fill}
                onChange={(fill) => {
                  if (!disabled) change("fill", fill as IconComposition["fill"]);
                }}
                options={[
                  { id: "linear", label: "Линейный" },
                  { id: "radial", label: "Радиальный" },
                  { id: "solid", label: "Однотонный" },
                  { id: "transparent", label: "Прозрачный" },
                ]}
              />
            </div>

            <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-3 orb:gap-3">
              <ColorPicker
                label="Цвет символа"
                value={activeValue.foreground}
                disabled={disabled}
                onChange={(hex) => change("foreground", hex)}
              />
              {activeValue.fill !== "transparent" ? (
                <ColorPicker
                  label={activeValue.fill === "solid" ? "Цвет фона" : "Основной цвет"}
                  value={activeValue.background}
                  disabled={disabled}
                  onChange={(hex) => change("background", hex)}
                />
              ) : null}
              {activeValue.fill === "linear" || activeValue.fill === "radial" ? (
                <ColorPicker
                  label="Второй цвет"
                  value={activeValue.background_end}
                  disabled={disabled}
                  onChange={(hex) => change("background_end", hex)}
                />
              ) : null}
            </div>

            {activeValue.fill === "linear" ? (
              <RangeSliderField
                label="Направление градиента"
                value={activeValue.angle}
                min={0}
                max={360}
                step={1}
                unit="°"
                disabled={disabled}
                onChange={(v) => change("angle", v)}
              />
            ) : null}

            {activeValue.fill === "radial" ? (
              <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-3">
                <RangeSliderField
                  label="Центр градиента X"
                  value={activeValue.gradient_cx ?? 50}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={disabled}
                  onChange={(v) => change("gradient_cx", v)}
                />
                <RangeSliderField
                  label="Центр градиента Y"
                  value={activeValue.gradient_cy ?? 50}
                  min={0}
                  max={100}
                  unit="%"
                  disabled={disabled}
                  onChange={(v) => change("gradient_cy", v)}
                />
              </div>
            ) : null}
          </Stack>
        </Card>

        {/* Interface Accent Color */}
        {accentConfig && onAccentConfigChange ? (
          <Card>
            <Stack gap="md">
              <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
                <div>
                  <div className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">
                    Акцентный цвет интерфейса
                  </div>
                  <div className="orb:text-xs orb:text-[var(--muted)]">
                    Применяется к кнопкам, переключателям и активным элементам меню
                  </div>
                </div>
                <label className="orb:flex orb:items-center orb:gap-2.5 orb:cursor-pointer">
                  <Switch
                    checked={accentConfig.mode === "synced"}
                    disabled={disabled}
                    onCheckedChange={(synced) => {
                      const nextMode: AccentSyncMode = synced ? "synced" : "independent";
                      onAccentConfigChange({
                        mode: nextMode,
                        color: synced
                          ? (normalizeHexColor(activeValue.background) ?? DEFAULT_ACCENT_COLOR)
                          : (accentConfig.color ??
                            normalizeHexColor(activeValue.background) ??
                            DEFAULT_ACCENT_COLOR),
                      });
                    }}
                    aria-label="Использовать основной цвет иконки"
                  />
                  <span className="orb:text-xs orb:font-medium orb:text-[var(--text)]">
                    Использовать основной цвет иконки
                  </span>
                </label>
              </div>

              {accentConfig.mode === "independent" ? (
                <Stack gap="sm">
                  <div className="orb:flex orb:flex-wrap orb:gap-2">
                    {ACCENT_PRESETS.map((preset) => {
                      const selected = effectiveAccentHex.toLowerCase() === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          disabled={disabled}
                          aria-pressed={selected}
                          aria-label={`Акцент ${preset.label}`}
                          onClick={() =>
                            onAccentConfigChange({ mode: "independent", color: preset.hex })
                          }
                          className={cn(
                            "orb:flex orb:items-center orb:gap-1.5 orb:px-2.5 orb:py-1.5 orb:rounded-[10px] orb:border orb:text-xs orb:cursor-pointer orb:transition-colors",
                            selected
                              ? "orb:border-[var(--accent-solid)] orb:bg-[var(--accent-soft)] orb:text-[var(--text)]"
                              : "orb:border-[var(--border)] orb:bg-[var(--input)] orb:text-[var(--secondary)]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="orb:w-3.5 orb:h-3.5 orb:rounded-full orb:border orb:border-black/10"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <ColorPicker
                    label="Акцентный цвет"
                    value={effectiveAccentHex}
                    disabled={disabled}
                    onChange={(hex) =>
                      onAccentConfigChange({
                        mode: "independent",
                        color: normalizeHexColor(hex) ?? hex,
                      })
                    }
                  />
                </Stack>
              ) : (
                <div className="orb:text-xs orb:text-[var(--secondary)]">
                  Акцент синхронизирован с основным цветом иконки ({effectiveAccentHex}).
                </div>
              )}
            </Stack>
          </Card>
        ) : null}

        {/* Geometry */}
        <Card>
          <Stack gap="md">
            <div className="orb:text-sm orb:font-semibold orb:text-[var(--text)]">Геометрия</div>
            <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-4">
              <RangeSliderField
                label="Скругление углов"
                value={activeValue.radius}
                min={0}
                max={50}
                unit="%"
                disabled={disabled}
                onChange={(v) => change("radius", v)}
              />
              <RangeSliderField
                label="Размер символа"
                value={activeValue.size}
                min={10}
                max={100}
                unit="%"
                disabled={disabled}
                onChange={(v) => change("size", v)}
              />
              <RangeSliderField
                label="Масштаб"
                value={activeValue.scale}
                min={0.1}
                max={2}
                step={0.1}
                unit="×"
                disabled={disabled}
                onChange={(v) => change("scale", v)}
              />
              <RangeSliderField
                label="Внутренние отступы"
                value={activeValue.padding}
                min={0}
                max={40}
                unit="%"
                disabled={disabled}
                onChange={(v) => change("padding", v)}
              />
              <RangeSliderField
                label="Положение X"
                value={activeValue.position_x}
                min={0}
                max={100}
                unit="%"
                disabled={disabled}
                onChange={(v) => change("position_x", v)}
              />
              <RangeSliderField
                label="Положение Y"
                value={activeValue.position_y}
                min={0}
                max={100}
                unit="%"
                disabled={disabled}
                onChange={(v) => change("position_y", v)}
              />
              {activeValue.source === "library" || activeValue.source === "svg" ? (
                <RangeSliderField
                  label="Толщина линий"
                  value={activeValue.stroke_width}
                  min={0.5}
                  max={5}
                  step={0.5}
                  disabled={disabled}
                  onChange={(v) => change("stroke_width", v)}
                />
              ) : null}
            </div>
          </Stack>
        </Card>
      </Stack>
    </div>
  );
}
