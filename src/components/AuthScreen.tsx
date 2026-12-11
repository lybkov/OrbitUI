import {
  AlertTriangle,
  Lock,
  LogIn,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Card } from "./Card";
import { InlineLoader } from "./FluidLoader";
import { IconTile } from "./IconTile";

export type AuthScreenStatus =
  | "idle"
  | "loading"
  | "error"
  | "session_expired"
  | "access_denied"
  | "offline";

export interface AuthScreenProps {
  appName?: string;
  logo?: ReactNode;
  subtitle?: string;
  loginLabel?: string;
  retryLabel?: string;
  status?: AuthScreenStatus;
  errorMessage?: string;
  onLogin?: () => void;
  onRetry?: () => void;
  showHttpsBadge?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

const DEFAULT_STATUS_MESSAGES: Record<Exclude<AuthScreenStatus, "idle" | "loading">, string> = {
  error: "Не удалось выполнить вход. Повторите попытку.",
  session_expired: "Срок действия сессии истёк. Выполните повторный вход.",
  access_denied: "Доступ запрещён или учётная запись не имеет прав для работы с приложением.",
  offline: "Отсутствует подключение к сети. Восстановите соединение для входа.",
};

export function AuthScreen({
  appName = "Application",
  logo,
  subtitle = "Вход в приложение",
  loginLabel = "Войти",
  retryLabel = "Повторить попытку",
  status = "idle",
  errorMessage,
  onLogin,
  onRetry,
  showHttpsBadge,
  footer,
  children,
  className,
}: AuthScreenProps) {
  const isHttps =
    showHttpsBadge ??
    (typeof window !== "undefined" && window.location.protocol === "https:");

  const isLoading = status === "loading";
  const isDanger = status === "access_denied" || status === "session_expired" || status === "error";
  const resolvedMessage =
    status !== "idle" && status !== "loading"
      ? errorMessage ?? DEFAULT_STATUS_MESSAGES[status]
      : errorMessage ?? null;

  const StatusIcon =
    status === "offline"
      ? WifiOff
      : status === "access_denied"
        ? ShieldAlert
        : AlertTriangle;

  return (
    <main className={cn("min-h-[100dvh] orb-canvas flex items-center justify-center px-4 py-6", className)}>
      <Card radius="hero" className="w-full max-w-[420px] p-6 sm:p-8 space-y-6">
        <header className="space-y-2">
          {logo ? (
            <div className="flex items-center gap-3">{logo}</div>
          ) : (
            <h1 className="text-[42px] leading-[48px] font-bold tracking-tight text-[var(--text)]">
              {appName}
              <span className="text-[var(--accent)]">.</span>
            </h1>
          )}
          {subtitle && (
            <p className="text-[15px] leading-[22px] text-[var(--secondary)]">{subtitle}</p>
          )}
        </header>

        <div className="space-y-4">
          {resolvedMessage && (
            <div
              role="alert"
              className={cn(
                "rounded-[14px] border p-3.5 text-[13px] leading-[19px] flex items-start gap-3",
                isDanger
                  ? "border-[var(--danger)]/40 bg-[var(--icon-danger-bg)]/50 text-[var(--danger)]"
                  : "border-[var(--border)] bg-[var(--input)] text-[var(--text)]",
              )}
            >
              <IconTile
                icon={StatusIcon}
                size="sm"
                tone={isDanger ? "danger" : "warning"}
              />
              <span className="pt-0.5">{resolvedMessage}</span>
            </div>
          )}

          {children}

          {onLogin && (
            <Button
              type="button"
              variant="primary"
              disabled={isLoading || status === "offline"}
              onClick={onLogin}
              className="w-full min-h-[44px]"
            >
              {isLoading ? (
                <>
                  <InlineLoader size={16} />
                  <span>Выполняется вход...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{loginLabel}</span>
                </>
              )}
            </Button>
          )}

          {onRetry && (status === "error" || status === "offline" || status === "access_denied") && (
            <Button type="button" variant="secondary" className="w-full" onClick={onRetry}>
              <RefreshCw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{retryLabel}</span>
            </Button>
          )}
        </div>

        {(isHttps || footer) && (
          <div className="pt-4 border-t border-[var(--divider)] space-y-2">
            {isHttps && (
              <div className="flex items-center gap-2 text-[12px] text-[var(--success)]">
                <Lock className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Защищённое соединение HTTPS</span>
              </div>
            )}
            {footer}
          </div>
        )}
      </Card>
    </main>
  );
}
