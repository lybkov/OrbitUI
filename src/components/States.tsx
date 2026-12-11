import { AlertCircle, Inbox, ShieldAlert, WifiOff } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Card } from "./Card";
import { IconTile } from "./IconTile";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse motion-reduce:animate-none rounded-[10px] bg-[var(--input)]",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon = Inbox,
  variant = "page",
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: typeof Inbox;
  variant?: "card" | "list" | "page" | "overlay";
}) {
  if (variant === "card") {
    return (
      <div className="py-3 px-2 flex flex-col items-center text-center gap-2">
        <IconTile icon={icon} size="sm" tone="neutral" />
        <div className="space-y-0.5 max-w-[360px]">
          <h3 className="text-[14px] leading-[20px] font-semibold text-[var(--text)]">{title}</h3>
          <p className="text-[12px] leading-[17px] text-[var(--secondary)]">{description}</p>
        </div>
        {action && <div className="mt-0.5">{action}</div>}
      </div>
    );
  }

  if (variant === "list" || variant === "overlay") {
    return (
      <div className="p-4 flex flex-col items-center text-center gap-2">
        <IconTile icon={icon} size="md" tone="neutral" />
        <div className="space-y-1 max-w-[380px]">
          <h3 className="text-[15px] leading-[21px] font-semibold text-[var(--text)]">{title}</h3>
          <p className="text-[13px] leading-[18px] text-[var(--secondary)]">{description}</p>
        </div>
        {action && <div className="mt-1">{action}</div>}
      </div>
    );
  }

  return (
    <Card className="p-6 md:p-8 flex flex-col items-center text-center gap-3">
      <IconTile icon={icon} size="xl" tone="neutral" />
      <div className="space-y-1 max-w-[420px]">
        <h3 className="text-[18px] leading-[24px] font-semibold text-[var(--text)]">{title}</h3>
        <p className="text-[14px] leading-[20px] text-[var(--secondary)]">{description}</p>
      </div>
      {action && <div className="mt-1">{action}</div>}
    </Card>
  );
}

export function ErrorState({
  message,
  detail,
  onRetry,
}: {
  message: string;
  detail?: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="p-6 flex flex-col items-start gap-3">
      <div className="flex items-start gap-3">
        <IconTile icon={AlertCircle} size="md" tone="danger" />
        <div className="min-w-0">
          <p className="text-[15px] leading-[21px] font-semibold text-[var(--text)]">{message}</p>
          {detail && (
            <p className="mt-1 text-[13px] leading-[18px] text-[var(--secondary)]">{detail}</p>
          )}
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </Card>
  );
}

export function OfflineNotice({
  message = "Нет подключения к серверу. Отображаются кэшированные данные.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="status"
      className="rounded-[12px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] leading-[18px] text-[var(--secondary)]"
    >
      <span className="inline-flex items-center gap-2">
        <WifiOff className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <Button variant="ghost" className="min-h-[32px] px-2.5 text-[12px]" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </div>
  );
}

export function PermissionDenied({
  title = "Доступ ограничен",
  description = "У текущей учётной записи недостаточно прав для просмотра этого раздела.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <EmptyState icon={ShieldAlert} title={title} description={description} />
  );
}
