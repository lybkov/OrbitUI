import * as PopoverPrimitive from "@radix-ui/react-popover";
import { ReactNode, useEffect, useState } from "react";
import { cn } from "../lib/cn";
import { OverlayLayerContext, overlayGeometry, useOverlayAnchor, useOverlayLayer } from "../lib/overlayLayer";

export interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
}

export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "end",
  side = "bottom",
  className,
}: PopoverProps) {
  const layer = useOverlayLayer();
  const { zIndex, portalContainer, registerChildLayer } = layer;
  const [internalOpen, setInternalOpen] = useState(false);
  const shown = open ?? internalOpen;
  const change = (next: boolean) => { setInternalOpen(next); onOpenChange?.(next); };
  const anchor = useOverlayAnchor(shown, () => change(false));
  useEffect(() => { if (shown) return registerChildLayer?.(); }, [shown, registerChildLayer]);
  return (
    <PopoverPrimitive.Root open={shown} onOpenChange={change}>
      <PopoverPrimitive.Trigger asChild ref={anchor}>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Content
          align={align}
          side={side}
          {...overlayGeometry}
          style={{ zIndex }}
          className={cn(
            "orb-popover orb:w-[min(320px,calc(100vw-24px))] orb:p-4 orb:outline-none",
            className,
          )}
        >
          <OverlayLayerContext.Provider value={{ ...layer, depth: layer.depth + 1, zIndex: zIndex + 10 }}>{children}</OverlayLayerContext.Provider>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
