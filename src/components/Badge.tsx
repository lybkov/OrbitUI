import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "orb:bg-[var(--input)] orb:text-[var(--secondary)]",
  accent: "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]",
  success: "orb:bg-[var(--icon-success-bg)] orb:text-[var(--success)]",
  warning: "orb:bg-[var(--icon-warning-bg)] orb:text-[var(--warning)]",
  danger: "orb:bg-[var(--icon-danger-bg)] orb:text-[var(--danger)]",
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
        "orb:inline-flex orb:w-fit orb:self-start orb:shrink-0 orb:items-center orb:gap-1 orb:rounded-[8px] orb:px-[7px] orb:py-[3px] orb:text-[11px] orb:leading-[16px] orb:font-medium",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
