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
    <main className={cn("orb:min-h-[100dvh] orb-canvas orb:flex orb:items-center orb:justify-center orb:px-4 orb:py-6", className)}>
      <Card radius="hero" className="orb:w-full orb:max-w-[420px] orb:p-6 orb:sm:p-8 orb:space-y-6">
        <header className="orb:space-y-2">
          <div className="orb:flex orb:items-center orb:gap-3 orb:min-w-0">
            <div className="orb:shrink-0">{logo}</div>
            <h1 className="orb:min-w-0 orb:flex-1 orb:text-[24px] orb:leading-[30px] orb:min-[390px]:text-[28px] orb:min-[390px]:leading-[34px] orb:sm:text-[42px] orb:sm:leading-[48px] orb:font-bold orb:tracking-tight orb:text-[var(--text)] orb:break-words">
              {appName}
            </h1>
          </div>
          {subtitle && (
            <p className="orb:text-[15px] orb:leading-[22px] orb:text-[var(--secondary)]">{subtitle}</p>
          )}
        </header>

        <div className="orb:space-y-4">
          {resolvedMessage && (
            <div
              role="alert"
              className={cn(
                "orb:rounded-[14px] orb:border orb:p-3.5 orb:text-[13px] orb:leading-[19px] orb:flex orb:items-start orb:gap-3",
                isDanger
                  ? "orb:border-[var(--danger)]/40 orb:bg-[var(--icon-danger-bg)]/50 orb:text-[var(--danger)]"
                  : "orb:border-[var(--border)] orb:bg-[var(--input)] orb:text-[var(--text)]",
              )}
            >
              <IconTile
                icon={StatusIcon}
                size="sm"
                tone={isDanger ? "danger" : "warning"}
              />
              <span className="orb:pt-0.5">{resolvedMessage}</span>
            </div>
          )}

          {children}

          {onLogin && (
            <Button
              type="button"
              variant="primary"
              disabled={isLoading || status === "offline"}
              onClick={onLogin}
              className="orb:w-full orb:min-h-[44px]"
              style={{
                backgroundColor: "var(--button-primary-bg)",
                color: "var(--button-primary-text)",
              }}
            >
              {isLoading ? (
                <>
                  <InlineLoader size={16} />
                  <span>Выполняется вход...</span>
                </>
              ) : (
                <>
                  <LogIn className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{loginLabel}</span>
                </>
              )}
            </Button>
          )}

          {onRetry && (status === "error" || status === "offline" || status === "access_denied") && (
            <Button type="button" variant="secondary" className="orb:w-full" onClick={onRetry}>
              <RefreshCw className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{retryLabel}</span>
            </Button>
          )}
        </div>

        {(isHttps || footer) && (
          <div className="orb:pt-4 orb:border-t orb:border-[var(--divider)] orb:space-y-2">
            {isHttps && (
              <div className="orb:flex orb:items-center orb:gap-2 orb:text-[12px] orb:text-[var(--success)]">
                <Lock className="orb:w-4 orb:h-4 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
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
