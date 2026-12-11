import { ReactNode } from "react";
import { cn } from "../lib/cn";

export type FluidLoaderSize = 16 | 24 | 32 | 44 | 64;

export interface FluidLoaderProps {
  size?: FluidLoaderSize;
  label?: string;
  className?: string;
}

export function FluidLoader({
  size = 44,
  label = "Загрузка...",
  className,
}: FluidLoaderProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("inline-flex items-center justify-center shrink-0", className)}
    >
      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: size, height: size }}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export interface InlineLoaderProps {
  size?: 16 | 24;
  label?: string;
  className?: string;
}

export function InlineLoader({
  size = 16,
  label = "Загрузка...",
  className,
}: InlineLoaderProps) {
  return <FluidLoader size={size} label={label} className={className} />;
}

export interface PageLoaderProps {
  label?: string;
  className?: string;
}

export function PageLoader({ label, className }: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex-1 w-full min-h-[320px] flex flex-col items-center justify-center py-12",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: 44, height: 44 }}
      />
      {label ? (
        <p className="mt-[20px] text-[13px] leading-[18px] font-medium text-[var(--muted)] text-center">
          {label}
        </p>
      ) : (
        <span className="sr-only">Загрузка страницы...</span>
      )}
    </div>
  );
}

export interface AppLoaderProps {
  appName?: string;
  logo?: ReactNode;
  label?: string;
  fullscreen?: boolean;
  className?: string;
}

export function AppLoader({
  appName,
  logo,
  label,
  fullscreen = true,
  className,
}: AppLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "orb-canvas flex flex-col items-center justify-center px-4 text-center",
        fullscreen
          ? "fixed inset-0 z-[var(--z-dialog)] min-h-[100dvh]"
          : "w-full min-h-[360px] rounded-[24px]",
        className,
      )}
    >
      {logo ? (
        <div className="mb-6">{logo}</div>
      ) : appName ? (
        <p className="mb-6 text-[32px] leading-[36px] font-bold tracking-tight text-[var(--text)]">
          {appName}
          <span className="text-[var(--accent)]">.</span>
        </p>
      ) : null}

      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: 44, height: 44 }}
      />

      {label ? (
        <p className="mt-[20px] text-[13px] leading-[18px] font-medium text-[var(--muted)]">
          {label}
        </p>
      ) : (
        <span className="sr-only">Инициализация приложения...</span>
      )}
    </div>
  );
}
