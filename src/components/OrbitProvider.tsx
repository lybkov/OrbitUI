import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { ToastProvider } from "./Toast";
import { TooltipProvider } from "./Tooltip";
import { ThemeProvider, ThemeProviderProps } from "../theme/ThemeProvider";

export interface OrbitProviderProps extends Omit<ThemeProviderProps, "children"> {
  children: ReactNode;
  queryClient?: QueryClient;
}

export function OrbitProvider({
  children,
  queryClient: externalQueryClient,
  ...themeProps
}: OrbitProviderProps) {
  const [internalQueryClient] = useState(
    () =>
      externalQueryClient ??
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={internalQueryClient}>
      <ThemeProvider {...themeProps}>
        <TooltipProvider>
          <ToastProvider>{children}</ToastProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
