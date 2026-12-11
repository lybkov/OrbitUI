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
          ? "bg-[var(--raised)] border border-[var(--border)] p-[var(--pad)] min-w-0"
          : "orb-card min-w-0",
        radius === "md" && "!rounded-[16px]",
        radius === "hero" && "!rounded-[32px]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
