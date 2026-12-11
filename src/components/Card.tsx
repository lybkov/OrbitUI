import { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  radius?: "md" | "lg" | "hero";
  flat?: boolean;
}

export function Card({
  children,
  radius = "lg",
  flat = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        flat
          ? "orb:bg-[var(--raised)] orb:border orb:border-[var(--border)] orb:p-[var(--pad)] orb:min-w-0"
          : "orb-card orb:min-w-0",
        radius === "md" && "orb:!rounded-[16px]",
        radius === "hero" && "orb:!rounded-[32px]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
