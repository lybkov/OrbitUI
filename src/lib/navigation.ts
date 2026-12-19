import { createContext, useContext } from "react";

export type OrbitNavigateFn = (to: string) => void;

export const OrbitNavigationContext = createContext<OrbitNavigateFn | null>(null);

export function useOptionalOrbitNavigate(): OrbitNavigateFn | null {
  return useContext(OrbitNavigationContext);
}

export const PageTitleContext = createContext<string | null>(null);
