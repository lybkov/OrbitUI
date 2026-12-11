import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ComponentPropsWithoutRef, forwardRef, ReactNode } from "react";

export function TooltipProvider({ children }: { children: ReactNode }) {
  return <TooltipPrimitive.Provider delayDuration={350}>{children}</TooltipPrimitive.Provider>;
}

export interface TooltipProps
  extends Omit<ComponentPropsWithoutRef<typeof TooltipPrimitive.Trigger>, "asChild" | "content"> {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
}

export const Tooltip = forwardRef<HTMLButtonElement, TooltipProps>(function Tooltip(
  { content, children, side = "bottom", ...props },
  ref,
) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild ref={ref} {...props}>
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={8}
          className="z-[var(--z-tooltip)] max-w-[260px] rounded-[8px] bg-[var(--text)] text-[var(--on-accent)] dark:bg-[var(--raised)] dark:text-[var(--text)] dark:border dark:border-[var(--border)] px-[10px] py-[6px] text-[12px] leading-[16px] shadow-[var(--shadow)] select-none pointer-events-none motion-reduce:animate-none"
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
});
