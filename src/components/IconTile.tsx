import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type IconTileSize = "sm" | "md" | "lg" | "xl";
export type IconTileTone = "accent" | "neutral" | "success" | "warning" | "danger";

export interface IconTileProps {
  icon?: LucideIcon;
  children?: ReactNode;
  size?: IconTileSize;
  tone?: IconTileTone;
  className?: string;
  label?: string;
}

const SIZE_MAP: Record<IconTileSize, { box: string; icon: string }> = {
  sm: { box: "orb:w-7 orb:h-7 orb:rounded-[9px]", icon: "orb:w-4 orb:h-4" },
  md: { box: "orb:w-9 orb:h-9 orb:rounded-[11px]", icon: "orb:w-5 orb:h-5" },
  lg: { box: "orb:w-11 orb:h-11 orb:rounded-[14px]", icon: "orb:w-6 orb:h-6" },
  xl: { box: "orb:w-14 orb:h-14 orb:rounded-[18px]", icon: "orb:w-7 orb:h-7" },
};

const TONE_MAP: Record<IconTileTone, string> = {
  accent: "orb:bg-[var(--icon-tile-bg)] orb:text-[var(--icon-tile-ink)]",
  neutral: "orb:bg-[var(--input)] orb:text-[var(--secondary)]",
  success: "orb:bg-[var(--icon-success-bg)] orb:text-[var(--success)]",
  warning: "orb:bg-[var(--icon-warning-bg)] orb:text-[var(--warning)]",
  danger: "orb:bg-[var(--icon-danger-bg)] orb:text-[var(--danger)]",
};

export function IconTile({
  icon: Icon,
  children,
  size = "md",
  tone = "accent",
  className,
  label,
}: IconTileProps) {
  const { box, icon } = SIZE_MAP[size];
  return (
    <span
      className={cn(
        "orb:inline-grid orb:place-items-center orb:shrink-0",
        box,
        TONE_MAP[tone],
        className,
      )}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {Icon ? <Icon className={icon} strokeWidth={1.85} aria-hidden="true" /> : children}
    </span>
  );
}
