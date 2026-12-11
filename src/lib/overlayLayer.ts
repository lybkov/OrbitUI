import { createContext, useContext } from "react";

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
