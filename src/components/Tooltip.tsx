import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ComponentPropsWithoutRef, forwardRef, ReactNode, useState } from "react";
import { overlayGeometry, useOverlayAnchor, useOverlayLayer } from "../lib/overlayLayer";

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
  const [open, setOpen] = useState(false);
  const anchor = useOverlayAnchor(open, () => setOpen(false));
  return (
    <TooltipPrimitive.Root open={open} onOpenChange={setOpen}>
      <TooltipPrimitive.Trigger asChild ref={node => { anchor.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }} {...props}>
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={portalContainer ?? undefined}>
        <TooltipPrimitive.Content
          side={side}
          {...overlayGeometry}
          style={{ zIndex: Math.max(zIndex + 20, 400) }}
          className="orb-tooltip orb:max-w-[260px]  orb:px-[10px] orb:py-[6px] orb:text-[12px] orb:leading-[16px] orb:select-none orb:pointer-events-none orb:motion-reduce:animate-none"
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
});
