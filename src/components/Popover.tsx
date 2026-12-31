import * as PopoverPrimitive from "@radix-ui/react-popover";
import { ReactNode, useEffect, useState } from "react";
import { type OverlayPlacement, useOverlayPlacement } from "../lib/overlayPlacement";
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
  placement?: OverlayPlacement;
  arrowPadding?: number;
  sideOffset?: number;
  className?: string;
}

export function PopoverArrow({ width = 28, height = 16 }: { width?: number; height?: number }) {
  return (
    <PopoverPrimitive.Arrow asChild width={width} height={height}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 28 16"
        aria-hidden="true"
        className="orb-popover-arrow"
      >
        <path
          d="M 0.5 0 L 27.5 0 L 27.5 0.5 C 22.5 0.5, 19.5 6.8, 16.6 12.2 Q 14 16.8, 11.4 12.2 C 8.5 6.8, 5.5 0.5, 0.5 0.5 Z"
          className="orb-popover-arrow-fill"
        />
        <path
          d="M 0.5 0.5 C 5.5 0.5, 8.5 6.8, 11.4 12.2 Q 14 16.8, 16.6 12.2 C 19.5 6.8, 22.5 0.5, 27.5 0.5"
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
  placement,
  arrowPadding = 6,
  sideOffset,
  className,
}: PopoverProps) {
  const layer = useOverlayLayer();
  const { zIndex, portalContainer, registerChildLayer } = layer;
  const [internalOpen, setInternalOpen] = useState(false);
  const shown = open ?? internalOpen;
  const change = (next: boolean) => { setInternalOpen(next); onOpenChange?.(next); };
  const anchor = useOverlayAnchor(shown, () => change(false));
  const offset = sideOffset ?? (placement && showArrow ? 2 : showArrow ? 18 : overlayGeometry.sideOffset);
  const position = useOverlayPlacement(shown, anchor, side, placement, offset, showArrow ? 16 : 0);
  useEffect(() => { if (shown) return registerChildLayer?.(); }, [shown, registerChildLayer]);
  const content = (
    <OverlayLayerContext.Provider value={{ ...layer, depth: layer.depth + 1, zIndex: zIndex + 10 }}>
      {showArrow || placement ? (
        <div ref={position.body} style={{ maxHeight: position.maxHeight === undefined ? undefined : Math.max(0, position.maxHeight - 34) }} className="orb:max-h-[calc(min(var(--radix-popover-content-available-height,85dvh),85dvh)-34px)] orb:overflow-y-auto orb-scrollbar">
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
          side={position.side}
          {...overlayGeometry}
          sideOffset={offset}
          collisionPadding={position.padding}
          collisionBoundary={placement?.collisionBoundary}
          ref={position.panel}
          arrowPadding={placement ? 0 : arrowPadding}
          data-orb-placement={position.measuring ? undefined : placement?.mode}
          data-orb-arrow={showArrow ? "true" : undefined}
          style={{
                zIndex,
                visibility: position.measuring ? "hidden" : undefined,
                maxWidth: position.maxWidth,
                minWidth: placement ? 0 : undefined,
              }}
          className={cn(
            "orb-popover orb:w-[min(320px,calc(100vw-24px))] orb:p-4 orb:outline-none",
            className,
          )}
        >
          {content}
          {showArrow && <PopoverArrow width={placement ? 20 : undefined} />}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
