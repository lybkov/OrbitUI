import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export type CardDensity = "compact" | "normal" | "comfortable";
export type CardRadius = "sm" | "md" | "lg" | "hero";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  radius?: CardRadius;
  density?: CardDensity;
  flat?: boolean;
}

const DENSITY_PAD_CLASSES: Record<CardDensity, string> = {
  compact: "orb:!p-[12px]",
  normal: "orb:!p-[16px]",
  comfortable: "orb:!p-[24px]",
};

export function Card({
  children,
  radius = "md",
  density,
  flat = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        flat
          ? "orb:bg-[var(--raised)] orb:border orb:border-[var(--border)] orb:p-[var(--pad)] orb:rounded-[var(--card-radius)] orb:min-w-0"
          : "orb-card orb:min-w-0",
        radius === "sm" && "orb:!rounded-[8px]",
        radius === "md" && "orb:!rounded-[12px]",
        radius === "lg" && "orb:!rounded-[16px]",
        radius === "hero" && "orb:!rounded-[32px]",
        density && DENSITY_PAD_CLASSES[density],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
