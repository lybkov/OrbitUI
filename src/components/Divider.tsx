import { cn } from "../lib/cn";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function Divider({ orientation = "horizontal", className }: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(
        "bg-[var(--divider)] shrink-0",
        orientation === "horizontal" ? "h-px w-full" : "w-px h-full min-h-[16px]",
        className,
      )}
    />
  );
}
