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
  sm: { box: "w-7 h-7 rounded-[9px]", icon: "w-4 h-4" },
  md: { box: "w-9 h-9 rounded-[11px]", icon: "w-5 h-5" },
  lg: { box: "w-11 h-11 rounded-[14px]", icon: "w-6 h-6" },
  xl: { box: "w-14 h-14 rounded-[18px]", icon: "w-7 h-7" },
};

const TONE_MAP: Record<IconTileTone, string> = {
  accent: "bg-[var(--icon-tile-bg)] text-[var(--icon-tile-ink)]",
  neutral: "bg-[var(--input)] text-[var(--secondary)]",
  success: "bg-[var(--icon-success-bg)] text-[var(--success)]",
  warning: "bg-[var(--icon-warning-bg)] text-[var(--warning)]",
  danger: "bg-[var(--icon-danger-bg)] text-[var(--danger)]",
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
        "inline-grid place-items-center shrink-0",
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
