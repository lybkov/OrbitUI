import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { IconTile, IconTileTone } from "./IconTile";

export type NotificationLevel = "info" | "success" | "warning" | "error";

export interface NotificationCardProps {
  title: string;
  message?: string;
  level?: NotificationLevel;
  timestamp?: string;
  source?: string;
  unread?: boolean;
  actions?: ReactNode;
  onClick?: () => void;
  className?: string;
}

const LEVEL_META: Record<
  NotificationLevel,
  { icon: typeof Info; tone: IconTileTone; label: string }
> = {
  info: { icon: Info, tone: "accent", label: "Инфо" },
  success: { icon: CheckCircle2, tone: "success", label: "Успешно" },
  warning: { icon: AlertTriangle, tone: "warning", label: "Внимание" },
  error: { icon: XCircle, tone: "danger", label: "Ошибка" },
};

export function NotificationCard({
  title,
  message,
  level = "info",
  timestamp,
  source,
  unread = false,
  actions,
  onClick,
  className,
}: NotificationCardProps) {
  const meta = LEVEL_META[level];

  return (
    <Card
      onClick={onClick}
      className={cn(
        "orb:p-4 orb:flex orb:items-start orb:gap-3.5 orb:transition-colors",
        onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40",
        unread && "orb:border-[var(--accent)]/35",
        className,
      )}
    >
      <IconTile icon={meta.icon} size="md" tone={meta.tone} />
      <div className="orb:flex-1 orb:min-w-0 orb:space-y-1">
        <div className="orb:flex orb:items-center orb:gap-2 orb:flex-wrap">
          {unread && (
            <span
              aria-label="Непрочитано"
              className="orb:w-2 orb:h-2 orb:rounded-full orb:bg-[var(--accent-solid)] orb:shrink-0"
            />
          )}
          <h4 className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
            {title}
          </h4>
          {source && <Badge tone="neutral">{source}</Badge>}
        </div>
        {message && (
          <p className="orb:text-[13px] orb:leading-[19px] orb:text-[var(--secondary)] orb:line-clamp-2">
            {message}
          </p>
        )}
        {timestamp && (
          <p className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] tabular-nums">
            {timestamp}
          </p>
        )}
      </div>
      {actions && <div className="orb:flex orb:items-center orb:gap-1.5 orb:shrink-0">{actions}</div>}
    </Card>
  );
}
