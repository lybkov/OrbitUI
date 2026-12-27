import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { ErrorState } from "./States";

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
      className={cn("orb:inline-flex orb:items-center orb:justify-center orb:shrink-0", className)}
    >
      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: size, height: size }}
      />
      <span className="orb:sr-only">{label}</span>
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
        "orb:flex-1 orb:w-full orb:min-h-[320px] orb:flex orb:flex-col orb:items-center orb:justify-center orb:py-12",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: 44, height: 44 }}
      />
      {label ? (
        <p className="orb:mt-[20px] orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--muted)] orb:text-center">
          {label}
        </p>
      ) : (
        <span className="orb:sr-only">Загрузка страницы...</span>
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
        "orb-canvas orb:flex orb:flex-col orb:items-center orb:justify-center orb:px-4 orb:text-center",
        fullscreen
          ? "orb:fixed orb:inset-0 orb:z-[var(--z-dialog)] orb:min-h-[100dvh]"
          : "orb:w-full orb:min-h-[360px] orb:rounded-[24px]",
        className,
      )}
    >
      {logo ? (
        <div className="orb:mb-6">{logo}</div>
      ) : appName ? (
        <p className="orb:mb-6 orb:text-[32px] orb:leading-[36px] orb:font-bold orb:tracking-tight orb:text-[var(--text)]">
          {appName}
          <span className="orb:text-[var(--accent-ink)]">.</span>
        </p>
      ) : null}

      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: 44, height: 44 }}
      />

      {label ? (
        <p className="orb:mt-[20px] orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--muted)]">
          {label}
        </p>
      ) : (
        <span className="orb:sr-only">Инициализация приложения...</span>
      )}
    </div>
  );
}

export interface AppBootstrapProps {
  ready: boolean;
  error?: string | null;
  onRetry?: () => void;
  retryLabel?: string;
  children: ReactNode;
}

export function AppBootstrap({
  ready,
  error,
  onRetry,
  children,
}: AppBootstrapProps) {
  if (!ready && error) {
    return (
      <div className="orb-canvas orb:fixed orb:inset-0 orb:z-[var(--z-dialog)] orb:min-h-[100dvh] orb:flex orb:items-center orb:justify-center orb:px-4">
        <div className="orb:w-full orb:max-w-[420px]">
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      </div>
    );
  }
  if (!ready) {
    return <AppLoader />;
  }
  return <>{children}</>;
}
