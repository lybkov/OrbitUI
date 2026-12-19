import { createContext, useContext, useEffect, useRef } from "react";

export interface OverlayLayerContextValue {
  depth: number;
  zIndex: number;
  dialogZIndex: number;
  portalContainer: HTMLElement | null;
  registerChildLayer?: () => () => void;
}

export const OverlayLayerContext = createContext<OverlayLayerContextValue | null>(null);

export function useOverlayLayer(): OverlayLayerContextValue {
  return (
    useContext(OverlayLayerContext) ?? {
      depth: 0,
      zIndex: 200,
      dialogZIndex: 310,
      portalContainer: null,
    }
  );
}

export const overlayGeometry = { sideOffset: 6, collisionPadding: 12, hideWhenDetached: true, sticky: "always" as const };

export function useOverlayAnchor<T extends HTMLElement = HTMLButtonElement>(open: boolean, close: () => void) {
  const anchor = useRef<T>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const check = () => {
      let element: HTMLElement | null = anchor.current;
      if (!element?.isConnected) { closeRef.current(); return; }
      while (element) {
        const style = getComputedStyle(element);
        if (element.hidden || style.display === "none" || style.visibility === "hidden") { closeRef.current(); return; }
        element = element.parentElement;
      }
    };
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "style", "class"] });
    const intersection = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(entries => { if (entries.some(entry => !entry.isIntersecting)) closeRef.current(); });
    if (anchor.current) intersection?.observe(anchor.current);
    window.addEventListener("resize", check);
    return () => { observer.disconnect(); intersection?.disconnect(); window.removeEventListener("resize", check); };
  }, [open]);
  return anchor;
}

export function overlayDialogLayer(depth: number) {
  const root = typeof document === "undefined" ? null : document.documentElement;
  const tokens = root ? getComputedStyle(root) : null;
  const base = Number(tokens?.getPropertyValue("--z-scrim").trim() || 300);
  const step = Number(tokens?.getPropertyValue("--overlay-layer-step").trim() || 30);
  const scrimZ = base + (Math.max(1, depth) - 1) * step;
  return { scrimZ, dialogZ: scrimZ + 10, popupZ: scrimZ + 20 };
}
