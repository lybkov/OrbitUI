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
        "p-4 flex items-start gap-3.5 transition-colors",
        onClick && "cursor-pointer hover:border-[var(--accent)]/40",
        unread && "border-[var(--accent)]/35",
        className,
      )}
    >
      <IconTile icon={meta.icon} size="md" tone={meta.tone} />
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          {unread && (
            <span
              aria-label="Непрочитано"
              className="w-2 h-2 rounded-full bg-[var(--accent-solid)] shrink-0"
            />
          )}
          <h4 className="text-[14px] leading-[20px] font-semibold text-[var(--heading)] truncate">
            {title}
          </h4>
          {source && <Badge tone="neutral">{source}</Badge>}
        </div>
        {message && (
          <p className="text-[13px] leading-[19px] text-[var(--secondary)] line-clamp-2">
            {message}
          </p>
        )}
        {timestamp && (
          <p className="text-[12px] leading-[16px] text-[var(--muted)] tabular-nums">
            {timestamp}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-1.5 shrink-0">{actions}</div>}
    </Card>
  );
}
