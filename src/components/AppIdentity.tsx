import {
  Activity,
  Archive,
  Bell,
  BookOpen,
  Box,
  Calendar,
  Camera,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  FileText,
  Folder,
  Globe,
  Heart,
  Home,
  Image,
  Inbox,
  KeyRound,
  Layers,
  LineChart,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Music,
  Package,
  Palette,
  Play,
  Radio,
  Search,
  Server,
  Settings,
  Shield,
  Sparkles,
  Star,
  Terminal,
  Users,
  Video,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { CSSProperties, ReactNode, createElement, useEffect, useMemo, useState } from "react";
import { parseSafeSvg, type SafeSvgNode } from "./serviceMenuUtils";

function isSafeImageSrc(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("data:image/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function renderSafeSvgNode(node: SafeSvgNode, key: number): React.ReactElement {
  return createElement(
    node.tag,
    { ...node.props, key },
    ...node.children.map((child, idx) => renderSafeSvgNode(child, idx)),
  );
}
import { cn } from "../lib/cn";
import { normalizeHexColor, pickContrastingText } from "../theme/accent";

export interface AppIdentityPaletteEntry {
  id: string;
  label: string;
  hex: string;
  gradientFrom: string;
  gradientTo: string;
}

export const APP_IDENTITY_PALETTE: readonly AppIdentityPaletteEntry[] = Object.freeze([
  { id: "blue", label: "Синий", hex: "#2563EB", gradientFrom: "#3B82F6", gradientTo: "#1D4ED8" },
  { id: "indigo", label: "Индиго", hex: "#4F46E5", gradientFrom: "#6366F1", gradientTo: "#4338CA" },
  { id: "violet", label: "Фиолетовый", hex: "#7C3AED", gradientFrom: "#8B5CF6", gradientTo: "#6D28D9" },
  { id: "rose", label: "Малиновый", hex: "#E11D48", gradientFrom: "#F43F5E", gradientTo: "#BE123C" },
  { id: "orange", label: "Оранжевый", hex: "#EA580C", gradientFrom: "#F97316", gradientTo: "#C2410C" },
  { id: "amber", label: "Янтарный", hex: "#D99A50", gradientFrom: "#E5AA63", gradientTo: "#C47D32" },
  { id: "emerald", label: "Изумрудный", hex: "#059669", gradientFrom: "#10B981", gradientTo: "#047857" },
  { id: "teal", label: "Бирюзовый", hex: "#0D9488", gradientFrom: "#14B8A6", gradientTo: "#0F766E" },
  { id: "cyan", label: "Голубой", hex: "#0891B2", gradientFrom: "#06B6D4", gradientTo: "#0E7490" },
  { id: "slate", label: "Сланцевый", hex: "#475569", gradientFrom: "#64748B", gradientTo: "#334155" },
]);

export const APP_IDENTITY_ICONS = Object.freeze({
  activity: Activity,
  archive: Archive,
  bell: Bell,
  book: BookOpen,
  box: Box,
  calendar: Calendar,
  camera: Camera,
  chart: LineChart,
  "check-circle": CheckCircle2,
  cloud: Cloud,
  code: Code2,
  compass: Compass,
  cpu: Cpu,
  database: Database,
  "file-text": FileText,
  folder: Folder,
  globe: Globe,
  heart: Heart,
  home: Home,
  image: Image,
  inbox: Inbox,
  key: KeyRound,
  layers: Layers,
  lock: Lock,
  mail: Mail,
  map: MapPin,
  "message-square": MessageSquare,
  music: Music,
  package: Package,
  palette: Palette,
  play: Play,
  radio: Radio,
  search: Search,
  server: Server,
  settings: Settings,
  shield: Shield,
  sparkles: Sparkles,
  star: Star,
  terminal: Terminal,
  users: Users,
  video: Video,
  wallet: Wallet,
  wrench: Wrench,
  zap: Zap,
} satisfies Record<string, LucideIcon>);

export type AppIdentityIconName = keyof typeof APP_IDENTITY_ICONS;

export const APP_IDENTITY_ICON_NAMES: readonly AppIdentityIconName[] = Object.freeze(
  Object.keys(APP_IDENTITY_ICONS) as AppIdentityIconName[],
);

export const APP_IDENTITY_GEOMETRY = Object.freeze({
  radiusRatio: 0.24,
  paddingRatio: 0.22,
  symbolScale: 0.54,
  maskableSafeRadiusRatio: 0.4,
  sizes: Object.freeze({
    xs: 24,
    sm: 32,
    md: 40,
    lg: 56,
    xl: 72,
    "2xl": 96,
  }),
});

export type AppIconSize = keyof typeof APP_IDENTITY_GEOMETRY.sizes;
export type AppIconVariant = "gradient" | "solid" | "monochrome";
export type AppIconShape = "rounded" | "square" | "maskable";
export type AppIconAppearance = "auto" | "light" | "dark";

export interface AppIdentitySpec {
  id: string;
  name: string;
  icon?: AppIdentityIconName | string;
  color?: string;
}

export interface ResolvedAppIdentityColors {
  base: string;
  gradientFrom: string;
  gradientTo: string;
  foreground: string;
}

export function isAppIdentityIconName(value: string): value is AppIdentityIconName {
  return Object.prototype.hasOwnProperty.call(APP_IDENTITY_ICONS, value);
}

export function getAppIdentityIcon(name?: string | null): LucideIcon | null {
  if (!name) return null;
  const key = name.trim().toLowerCase();
  return isAppIdentityIconName(key) ? APP_IDENTITY_ICONS[key] : null;
}

export function getAppIdentityMonogram(name: string): string {
  const cleaned = name.trim();
  const match = cleaned.match(/[\p{L}\p{N}]/u);
  return (match ? match[0] : "A").toUpperCase();
}

function hashAppId(appId: string): number {
  let hash = 2166136261;
  for (let i = 0; i < appId.length; i += 1) {
    hash ^= appId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shiftHex(hex: string, delta: number): string {
  const clean = hex.slice(1);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(Number.parseInt(clean.slice(0, 2), 16) + delta);
  const g = clamp(Number.parseInt(clean.slice(2, 4), 16) + delta);
  const b = clamp(Number.parseInt(clean.slice(4, 6), 16) + delta);
  return (
    "#" +
    [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()
  );
}

export function pickAppIdentityColor(
  appId: string,
  explicitColor?: string | null,
): ResolvedAppIdentityColors {
  if (explicitColor) {
    const normalized = normalizeHexColor(explicitColor);
    if (normalized) {
      const preset = APP_IDENTITY_PALETTE.find((entry) => entry.hex === normalized);
      if (preset) {
        return {
          base: preset.hex,
          gradientFrom: preset.gradientFrom,
          gradientTo: preset.gradientTo,
          foreground: pickContrastingText(preset.hex),
        };
      }
      return {
        base: normalized,
        gradientFrom: shiftHex(normalized, 18),
        gradientTo: shiftHex(normalized, -22),
        foreground: pickContrastingText(normalized),
      };
    }
  }

  const index = hashAppId(appId || "app") % APP_IDENTITY_PALETTE.length;
  const entry = APP_IDENTITY_PALETTE[index]!;
  return {
    base: entry.hex,
    gradientFrom: entry.gradientFrom,
    gradientTo: entry.gradientTo,
    foreground: pickContrastingText(entry.hex),
  };
}

export interface AppIconProps {
  appId: string;
  name: string;
  src?: string | null;
  svg?: string | null;
  icon?: AppIdentityIconName | string | LucideIcon;
  color?: string;
  customSvg?: ReactNode;
  size?: AppIconSize | number;
  variant?: AppIconVariant;
  shape?: AppIconShape;
  appearance?: AppIconAppearance;
  decorative?: boolean;
  className?: string;
}

/**
 * Standardized App Identity visual primitive (M18).
 * Independent of user accent/theme overrides unless monochrome/auto appearance is selected.
 */
export function AppIcon({
  appId,
  name,
  src,
  svg,
  icon,
  color,
  customSvg,
  size = "md",
  variant = "gradient",
  shape = "rounded",
  appearance = "auto",
  decorative = true,
  className,
}: AppIconProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const px = typeof size === "number" ? size : APP_IDENTITY_GEOMETRY.sizes[size];
  const radiusPx = shape === "rounded" ? Math.round(px * APP_IDENTITY_GEOMETRY.radiusRatio) : 0;
  const symbolScale =
    shape === "maskable"
      ? APP_IDENTITY_GEOMETRY.maskableSafeRadiusRatio * 1.15
      : APP_IDENTITY_GEOMETRY.symbolScale;
  const symbolPx = Math.max(12, Math.round(px * symbolScale));
  const strokeWidth = px <= 24 ? 2.1 : px <= 40 ? 1.85 : 1.75;

  const colors = pickAppIdentityColor(appId, color);
  const safeSvg = useMemo(() => (svg ? parseSafeSvg(svg) : null), [svg]);
  const validSrc = src && !imgFailed && isSafeImageSrc(src) ? src.trim() : null;

  const IconComponent: LucideIcon | null =
    typeof icon === "string"
      ? getAppIdentityIcon(icon)
      : icon ?? null;

  const monoClasses =
    appearance === "dark"
      ? "orb:bg-[#1E293B] orb:text-[#F8FAFC] orb:border orb:border-white/15"
      : appearance === "light"
        ? "orb:bg-[#F1F5F9] orb:text-[#0F172A] orb:border orb:border-black/10"
        : "orb:bg-[var(--input)] orb:text-[var(--text)] orb:border orb:border-[var(--border)]";

  const surfaceStyle: CSSProperties = {
    width: px,
    height: px,
    borderRadius: radiusPx,
    ...(variant === "gradient"
      ? {
          backgroundImage: `linear-gradient(145deg, ${colors.gradientFrom} 0%, ${colors.gradientTo} 100%)`,
          color: colors.foreground,
        }
      : variant === "solid"
        ? {
            backgroundColor: colors.base,
            color: colors.foreground,
          }
        : {}),
  };

  const monogram = getAppIdentityMonogram(name);

  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      data-app-id={appId}
      data-identity-variant={variant}
      data-identity-shape={shape}
      style={surfaceStyle}
      className={cn(
        "orb:relative orb:inline-flex orb:items-center orb:justify-center orb:shrink-0 orb:select-none orb:overflow-hidden",
        variant !== "monochrome" && "orb:shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]",
        variant === "monochrome" && monoClasses,
        className,
      )}
    >
      {validSrc ? (
        <img
          src={validSrc}
          alt={decorative ? "" : name}
          width={px}
          height={px}
          onError={() => setImgFailed(true)}
          className="orb:w-full orb:h-full orb:object-cover"
        />
      ) : safeSvg ? (
        <span
          className="orb:inline-flex orb:items-center orb:justify-center"
          style={{ width: symbolPx, height: symbolPx }}
        >
          {renderSafeSvgNode(
            {
              ...safeSvg,
              props: {
                ...safeSvg.props,
                width: String(symbolPx),
                height: String(symbolPx),
                "aria-hidden": "true",
              },
            },
            0,
          )}
        </span>
      ) : customSvg ? (
        <span
          className="orb:inline-flex orb:items-center orb:justify-center"
          style={{ width: symbolPx, height: symbolPx }}
        >
          {customSvg}
        </span>
      ) : IconComponent ? (
        <IconComponent
          style={{ width: symbolPx, height: symbolPx }}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      ) : (
        <span
          className="orb:font-bold orb:leading-none orb:tracking-tight"
          style={{ fontSize: Math.max(11, Math.round(px * 0.44)) }}
        >
          {monogram}
        </span>
      )}
    </span>
  );
}
