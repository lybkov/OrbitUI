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
        "orb:animate-pulse orb:motion-reduce:animate-none orb:rounded-[10px] orb:bg-[var(--input)]",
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
      <div className="orb:py-3 orb:px-2 orb:flex orb:flex-col orb:items-center orb:text-center orb:gap-2">
        <IconTile icon={icon} size="sm" tone="neutral" />
        <div className="orb:space-y-0.5 orb:max-w-[360px]">
          <h3 className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)]">{title}</h3>
          <p className="orb:text-[12px] orb:leading-[17px] orb:text-[var(--secondary)]">{description}</p>
        </div>
        {action && <div className="orb:mt-0.5">{action}</div>}
      </div>
    );
  }

  if (variant === "list" || variant === "overlay") {
    return (
      <div className="orb:p-4 orb:flex orb:flex-col orb:items-center orb:text-center orb:gap-2">
        <IconTile icon={icon} size="md" tone="neutral" />
        <div className="orb:space-y-1 orb:max-w-[380px]">
          <h3 className="orb:text-[15px] orb:leading-[21px] orb:font-semibold orb:text-[var(--text)]">{title}</h3>
          <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]">{description}</p>
        </div>
        {action && <div className="orb:mt-1">{action}</div>}
      </div>
    );
  }

  return (
    <Card className="orb:p-6 orb:md:p-8 orb:flex orb:flex-col orb:items-center orb:text-center orb:gap-3">
      <IconTile icon={icon} size="xl" tone="neutral" />
      <div className="orb:space-y-1 orb:max-w-[420px]">
        <h3 className="orb:text-[18px] orb:leading-[24px] orb:font-semibold orb:text-[var(--text)]">{title}</h3>
        <p className="orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)]">{description}</p>
      </div>
      {action && <div className="orb:mt-1">{action}</div>}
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
    <Card className="orb:p-6 orb:flex orb:flex-col orb:items-start orb:gap-3">
      <div className="orb:flex orb:items-start orb:gap-3">
        <IconTile icon={AlertCircle} size="md" tone="danger" />
        <div className="orb:min-w-0">
          <p className="orb:text-[15px] orb:leading-[21px] orb:font-semibold orb:text-[var(--text)]">{message}</p>
          {detail && (
            <p className="orb:mt-1 orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]">{detail}</p>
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
      className="orb:rounded-[12px] orb:border orb:border-[var(--border)] orb:bg-[var(--raised)] orb:px-3.5 orb:py-2.5 orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2 orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]"
    >
      <span className="orb:inline-flex orb:items-center orb:gap-2">
        <WifiOff className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <Button variant="ghost" className="orb:min-h-[32px] orb:px-2.5 orb:text-[12px]" onClick={onRetry}>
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
