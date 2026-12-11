import { createContext, useContext } from "react";

export interface OverlayLayerContextValue {
  zIndex: number;
  portalContainer: HTMLElement | null;
}

export const OverlayLayerContext = createContext<OverlayLayerContextValue | null>(null);

export function useOverlayLayer(): OverlayLayerContextValue {
  return useContext(OverlayLayerContext) ?? { zIndex: 200, portalContainer: null };
}
