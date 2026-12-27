import {
  AlertTriangle,
  Ban,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileQuestion,
  Lock,
  ServerCrash,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { cn } from "../lib/cn";
import { ERROR_PAGE_VARIANTS, ErrorPageCode } from "../lib/errorPageHtml";
import { Button } from "./Button";
import { Card } from "./Card";
import { IconTile } from "./IconTile";

export type { ErrorPageCode } from "../lib/errorPageHtml";

export interface ErrorPageAction {
  label?: string;
  onClick?: () => void;
  href?: string;
  loading?: boolean;
  disabled?: boolean;
}

export interface ErrorPageProps {
  code?: ErrorPageCode;
  title?: string;
  description?: string;
  appName?: string;
  logo?: ReactNode;
  technicalCode?: string;
  requestId?: string;
  correlationId?: string;
  retryAfter?: number;
  primaryAction?: ErrorPageAction;
  secondaryAction?: ErrorPageAction;
  className?: string;
}

function getErrorIcon(code: ErrorPageCode) {
  switch (code) {
    case 401:
      return Lock;
    case 403:
      return ShieldAlert;
    case 404:
      return FileQuestion;
    case 405:
      return Ban;
    case 429:
    case 504:
      return Clock;
    case "offline":
      return WifiOff;
    case 500:
    case 502:
    case 503:
      return ServerCrash;
    default:
      return AlertTriangle;
  }
}

export function ErrorPage({
  code = "unknown",
  title,
  description,
  appName = "Orbit",
  logo,
  technicalCode,
  requestId,
  correlationId,
  retryAfter,
  primaryAction,
  secondaryAction,
  className,
}: ErrorPageProps) {
  const variant = ERROR_PAGE_VARIANTS[code] ?? ERROR_PAGE_VARIANTS.unknown;
  const Icon = getErrorIcon(code);
  const resolvedTitle = title ?? variant.title;
  const resolvedDescription = description ?? variant.description;
  const primaryLabel = primaryAction?.label ?? variant.defaultActionLabel;
  const hasPrimary = Boolean(primaryAction?.onClick || primaryAction?.href);
  const hasSecondary = Boolean(secondaryAction?.onClick || secondaryAction?.href);
  const initialRetrySeconds =
    typeof retryAfter === "number" && retryAfter > 0 ? Math.ceil(retryAfter) : null;
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(initialRetrySeconds);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRemainingSeconds(initialRetrySeconds);
  }, [initialRetrySeconds]);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [remainingSeconds]);

  const codeDisplay = technicalCode
    ? `${String(code).toUpperCase()} · ${technicalCode}`
    : String(code).toUpperCase();

  const handleCopyDiagnostics = async () => {
    const lines = [`Код: ${codeDisplay}`];
    if (requestId) lines.push(`Request ID: ${requestId}`);
    if (correlationId) lines.push(`Correlation ID: ${correlationId}`);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(lines.join("\n"));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <main
      className={cn(
        "orb-canvas orb:min-h-[100dvh] orb:flex orb:items-center orb:justify-center orb:px-4 orb:py-6",
        className,
      )}
    >
      <Card radius="hero" className="orb:w-full orb:max-w-[440px] orb:p-6 orb:sm:p-8 orb:space-y-6">
        <header className="orb:flex orb:items-center orb:gap-3">
          {logo ?? (
            <span
              aria-hidden="true"
              className="orb:w-8 orb:h-8 orb:rounded-[10px] orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:inline-grid orb:place-items-center orb:text-[14px] orb:font-bold orb:shrink-0"
            >
              {appName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="orb:text-[24px] orb:leading-[30px] orb:font-bold orb:tracking-tight orb:text-[var(--text)]">
            {appName}
          </span>
        </header>

        <div className="orb:space-y-4">
          <div className="orb:flex orb:items-center orb:gap-3">
            <IconTile icon={Icon} size="lg" tone={variant.tone} />
            {typeof code === "number" && (
              <span className="orb:inline-flex orb:items-center orb:px-2.5 orb:py-1 orb:rounded-full orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:text-[12px] orb:font-semibold orb:text-[var(--secondary)] tabular-nums">
                HTTP {code}
              </span>
            )}
          </div>

          <div className="orb:space-y-1.5">
            <h1 className="orb:text-[22px] orb:leading-[28px] orb:font-semibold orb:text-[var(--text)]">
              {resolvedTitle}
            </h1>
            <p className="orb:text-[14px] orb:leading-[21px] orb:text-[var(--secondary)]">
              {resolvedDescription}
            </p>
          </div>

          {remainingSeconds !== null && (
            <div
              data-testid="error-retry-countdown"
              className="orb:rounded-[12px] orb:bg-[var(--input)] orb:px-3 orb:py-2.5 orb:text-[13px] orb:text-[var(--text)] tabular-nums"
            >
              {remainingSeconds > 0
                ? `Повторная попытка будет доступна через ${remainingSeconds} сек.`
                : "Можно повторить попытку."}
            </div>
          )}

          {(hasPrimary || hasSecondary) && (
            <div className="orb:flex orb:flex-wrap orb:gap-2.5 orb:pt-1">
              {hasPrimary &&
                (primaryAction?.href && !primaryAction.onClick ? (
                  <a
                    href={primaryAction.href}
                    className="orb:inline-flex orb:items-center orb:justify-center orb:h-10 orb:px-4 orb:rounded-[12px] orb:text-[14px] orb:font-medium orb:bg-[var(--button-primary-bg)] orb:text-[var(--button-primary-text)] orb:no-underline"
                  >
                    {primaryLabel}
                  </a>
                ) : (
                  <Button
                    variant="primary"
                    loading={primaryAction?.loading}
                    disabled={primaryAction?.disabled}
                    onClick={primaryAction?.onClick}
                  >
                    {primaryLabel}
                  </Button>
                ))}
              {hasSecondary &&
                (secondaryAction?.href && !secondaryAction.onClick ? (
                  <a
                    href={secondaryAction.href}
                    className="orb:inline-flex orb:items-center orb:justify-center orb:h-10 orb:px-4 orb:rounded-[12px] orb:text-[14px] orb:font-medium orb:bg-[var(--input)] orb:text-[var(--text)] orb:border orb:border-[var(--border)] orb:no-underline"
                  >
                    {secondaryAction.label ?? "Назад"}
                  </a>
                ) : (
                  <Button
                    variant="secondary"
                    loading={secondaryAction?.loading}
                    disabled={secondaryAction?.disabled}
                    onClick={secondaryAction?.onClick}
                  >
                    {secondaryAction?.label ?? "Назад"}
                  </Button>
                ))}
            </div>
          )}
        </div>

        <div className="orb:pt-4 orb:border-t orb:border-[var(--divider)] orb:space-y-2.5 orb:text-[12px] orb:text-[var(--muted)] tabular-nums">
          <button
            type="button"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((v) => !v)}
            className="orb:w-full orb:flex orb:items-center orb:justify-between orb:gap-2 orb:text-[12px] orb:font-medium orb:text-[var(--secondary)] orb:cursor-pointer orb:text-left"
          >
            <span>Технические сведения</span>
            <ChevronDown
              className={cn("orb:w-4 orb:h-4 orb:transition-transform", detailsOpen && "orb:rotate-180")}
              aria-hidden="true"
            />
          </button>
          {detailsOpen && (
            <div className="orb:rounded-[12px] orb:bg-[var(--input)] orb:p-3 orb:space-y-1.5 orb:break-words">
              <div>Код: {codeDisplay}</div>
              {requestId && <div>Request ID: {requestId}</div>}
              {correlationId && <div>Correlation ID: {correlationId}</div>}
              <div className="orb:pt-1">
                <Button variant="ghost" onClick={() => void handleCopyDiagnostics()}>
                  {copied ? (
                    <Check className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? "Скопировано" : "Скопировать диагностику"}</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </main>
  );
}
