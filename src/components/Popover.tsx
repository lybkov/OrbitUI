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
  showArrow?: boolean;
  arrowPadding?: number;
  sideOffset?: number;
  className?: string;
}

export function PopoverArrow({ width = 14, height = 7 }: { width?: number; height?: number }) {
  return (
    <PopoverPrimitive.Arrow asChild width={width} height={height}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 14 7"
        aria-hidden="true"
        className="orb-popover-arrow"
      >
        <path
          d="M 0.5 0 L 13.5 0 L 8.2 5.8 Q 7 7 5.8 5.8 Z"
          className="orb-popover-arrow-fill"
        />
        <path
          d="M 0.5 0.5 L 5.8 5.8 Q 7 7 8.2 5.8 L 13.5 0.5"
          className="orb-popover-arrow-stroke"
        />
      </svg>
    </PopoverPrimitive.Arrow>
  );
}

export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "end",
  side = "bottom",
  showArrow = false,
  arrowPadding = 14,
  sideOffset,
  className,
}: PopoverProps) {
  const layer = useOverlayLayer();
  const { zIndex, portalContainer, registerChildLayer } = layer;
  const [internalOpen, setInternalOpen] = useState(false);
  const shown = open ?? internalOpen;
  const change = (next: boolean) => { setInternalOpen(next); onOpenChange?.(next); };
  const anchor = useOverlayAnchor(shown, () => change(false));
  useEffect(() => { if (shown) return registerChildLayer?.(); }, [shown, registerChildLayer]);
  const content = (
    <OverlayLayerContext.Provider value={{ ...layer, depth: layer.depth + 1, zIndex: zIndex + 10 }}>
      {showArrow ? (
        <div className="orb:max-h-[calc(min(var(--radix-popover-content-available-height,85dvh),85dvh)-34px)] orb:overflow-y-auto orb-scrollbar">
          {children}
        </div>
      ) : (
        children
      )}
    </OverlayLayerContext.Provider>
  );
  return (
    <PopoverPrimitive.Root open={shown} onOpenChange={change}>
      <PopoverPrimitive.Trigger asChild ref={anchor}>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Content
          align={align}
          side={side}
          {...overlayGeometry}
          sideOffset={sideOffset ?? (showArrow ? 10 : overlayGeometry.sideOffset)}
          arrowPadding={arrowPadding}
          data-orb-arrow={showArrow ? "true" : undefined}
          style={{ zIndex }}
          className={cn(
            "orb-popover orb:w-[min(320px,calc(100vw-24px))] orb:p-4 orb:outline-none",
            className,
          )}
        >
          {content}
          {showArrow && <PopoverArrow />}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
