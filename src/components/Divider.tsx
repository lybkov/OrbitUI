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
        "orb:bg-[var(--divider)] orb:shrink-0",
        orientation === "horizontal" ? "orb:h-px orb:w-full" : "orb:w-px orb:h-full orb:min-h-[16px]",
        className,
      )}
    />
  );
}
