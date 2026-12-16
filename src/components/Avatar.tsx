import { User } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "../lib/cn";
import { getOrbitGeometryDataUri } from "./OrbitGeometryAvatars";
import { getUserInitials } from "./ProfileMenu";

export type AvatarNumericSize = 24 | 32 | 40 | 48 | 64 | 96;
export type AvatarSize = AvatarNumericSize | "sm" | "md" | "lg";
export type AvatarShape = "circle" | "rounded";

export const LEGACY_AVATAR_IDS: readonly string[] = Array.from(
  { length: 24 },
  (_, index) => `orbit-${String(index + 1).padStart(2, "0")}`,
);

export function isLegacyAvatarId(id: string | null | undefined): boolean {
  return Boolean(id && LEGACY_AVATAR_IDS.includes(id));
}

export function resolveAvatarSrc(options: {
  src?: string | null;
  geometryId?: string | null;
  legacyBaseUrl?: string;
}): string | null {
  if (options.geometryId) {
    const geometryUri = getOrbitGeometryDataUri(options.geometryId);
    if (geometryUri) return geometryUri;
    if (isLegacyAvatarId(options.geometryId) && options.legacyBaseUrl) {
      return `${options.legacyBaseUrl.replace(/\/$/, "")}/${options.geometryId}.svg`;
    }
  }
  return options.src ?? null;
}

const SIZE_PX: Record<AvatarSize, number> = {
  24: 24,
  32: 32,
  40: 40,
  48: 48,
  64: 64,
  96: 96,
  sm: 28,
  md: 36,
  lg: 48,
};

const AVATAR_PALETTE = [
  { bg: "#EEF2FF", fg: "#3730A3" },
  { bg: "#E0F2FE", fg: "#075985" },
  { bg: "#ECFDF5", fg: "#065F46" },
  { bg: "#FEF3C7", fg: "#92400E" },
  { bg: "#FCE7F3", fg: "#9D174D" },
  { bg: "#F3E8FF", fg: "#6B21A8" },
] as const;

function pickAvatarColors(seed: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length] ?? AVATAR_PALETTE[0];
}

export interface AvatarProps {
  name?: string;
  src?: string | null;
  geometryId?: string | null;
  seed?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  loading?: boolean;
  className?: string;
}

export function Avatar({
  name,
  src,
  geometryId,
  seed,
  size = "md",
  shape = "circle",
  loading = false,
  className,
}: AvatarProps) {
  const resolvedSrc = resolveAvatarSrc({ src, geometryId });
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [resolvedSrc]);

  const px = SIZE_PX[size] ?? 36;
  const fontSize = Math.max(10, Math.round(px * 0.36));
  const iconSize = Math.max(12, Math.round(px * 0.5));
  const radiusClass = shape === "rounded" ? "orb:rounded-[22%]" : "orb:rounded-full";
  const boxStyle: CSSProperties = { width: `${px}px`, height: `${px}px`, fontSize: `${fontSize}px` };

  if (loading) {
    return (
      <span
        aria-busy="true"
        aria-label={name ? `Загрузка аватара ${name}` : "Загрузка аватара"}
        style={boxStyle}
        className={cn(
          "orb:inline-block orb:shrink-0 orb:bg-[var(--input)] orb:animate-pulse orb:border orb:border-[var(--border)]",
          radiusClass,
          className,
        )}
      />
    );
  }

  if (resolvedSrc && failedSrc !== resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={name ?? "Аватар"}
        style={boxStyle}
        onError={() => setFailedSrc(resolvedSrc)}
        className={cn(
          "orb:object-cover orb:shrink-0 orb:border orb:border-[var(--border)] orb:select-none",
          radiusClass,
          className,
        )}
      />
    );
  }

  const trimmed = name?.trim() ?? "";
  const hasName = trimmed.length > 0 && trimmed !== "?";
  const palette = hasName ? pickAvatarColors(seed ?? trimmed) : null;

  return (
    <span
      role="img"
      aria-label={hasName ? trimmed : "Аватар пользователя"}
      style={
        palette
          ? { ...boxStyle, backgroundColor: palette.bg, color: palette.fg }
          : boxStyle
      }
      className={cn(
        "orb:font-semibold orb:inline-flex orb:items-center orb:justify-center orb:shrink-0 orb:select-none orb:border orb:border-[var(--border)]",
        !palette && "orb:bg-[var(--input)] orb:text-[var(--secondary)]",
        radiusClass,
        className,
      )}
    >
      {hasName ? (
        getUserInitials(trimmed)
      ) : (
        <User style={{ width: `${iconSize}px`, height: `${iconSize}px` }} aria-hidden="true" />
      )}
    </span>
  );
}

export interface AvatarGroupItem {
  id?: string;
  name?: string;
  src?: string | null;
  geometryId?: string | null;
  seed?: string;
}

export interface AvatarGroupProps {
  items: readonly AvatarGroupItem[];
  max?: number;
  size?: AvatarSize;
  shape?: AvatarShape;
  className?: string;
}

export function AvatarGroup({
  items,
  max = 4,
  size = 32,
  shape = "circle",
  className,
}: AvatarGroupProps) {
  const limit = Math.max(1, max);
  const visible = items.slice(0, limit);
  const overflow = Math.max(0, items.length - visible.length);
  const px = SIZE_PX[size] ?? 32;
  const fontSize = Math.max(10, Math.round(px * 0.34));
  const radiusClass = shape === "rounded" ? "orb:rounded-[22%]" : "orb:rounded-full";

  return (
    <div className={cn("orb:inline-flex orb:items-center", className)}>
      {visible.map((item, idx) => (
        <div
          key={item.id ?? `${item.name ?? "avatar"}-${idx}`}
          className={cn(
            "orb:ring-2 orb:ring-[var(--surface)]",
            radiusClass,
            idx > 0 && "orb:-ml-2",
          )}
        >
          <Avatar
            name={item.name}
            src={item.src}
            geometryId={item.geometryId}
            seed={item.seed ?? item.id}
            size={size}
            shape={shape}
          />
        </div>
      ))}
      {overflow > 0 && (
        <span
          aria-label={`Ещё ${overflow}`}
          style={{ width: `${px}px`, height: `${px}px`, fontSize: `${fontSize}px` }}
          className={cn(
            "orb:-ml-2 orb:ring-2 orb:ring-[var(--surface)] orb:bg-[var(--input)] orb:text-[var(--text)] orb:border orb:border-[var(--border)] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center orb:shrink-0 orb:select-none",
            radiusClass,
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
