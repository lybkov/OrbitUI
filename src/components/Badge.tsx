import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--input)] text-[var(--secondary)]",
  accent: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  success: "bg-[var(--icon-success-bg)] text-[var(--success)]",
  warning: "bg-[var(--icon-warning-bg)] text-[var(--warning)]",
  danger: "bg-[var(--icon-danger-bg)] text-[var(--danger)]",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[8px] px-[7px] py-[3px] text-[11px] leading-[16px] font-medium",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
