import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ComponentPropsWithoutRef, forwardRef, ReactNode } from "react";
import { useOverlayLayer } from "../lib/overlayLayer";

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
  const { zIndex, portalContainer } = useOverlayLayer();
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild ref={ref} {...props}>
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={portalContainer ?? undefined}>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={8}
          style={{ zIndex: Math.max(zIndex + 20, 400) }}
          className="orb-tooltip orb:max-w-[260px] orb:rounded-[8px] orb:px-[10px] orb:py-[6px] orb:text-[12px] orb:leading-[16px] orb:select-none orb:pointer-events-none orb:motion-reduce:animate-none"
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
});
