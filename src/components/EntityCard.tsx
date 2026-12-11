import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Avatar } from "./Avatar";
import { Card } from "./Card";

export interface EntityMetaItem {
  id: string;
  label: string;
  value: ReactNode;
}

export interface EntityCardProps {
  title: string;
  subtitle?: string;
  description?: string;
  icon?: ReactNode;
  avatarName?: string;
  avatarSrc?: string | null;
  badges?: ReactNode;
  meta?: EntityMetaItem[];
  actions?: ReactNode;
  footer?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function EntityCard({
  title,
  subtitle,
  description,
  icon,
  avatarName,
  avatarSrc,
  badges,
  meta,
  actions,
  footer,
  onClick,
  className,
}: EntityCardProps) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "flex flex-col justify-between gap-4 transition-colors",
        onClick && "cursor-pointer hover:border-[var(--accent)]/40",
        className,
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {icon ? (
              <div className="shrink-0">{icon}</div>
            ) : avatarName || avatarSrc ? (
              <Avatar name={avatarName} src={avatarSrc} size="md" />
            ) : null}
            <div className="min-w-0">
              <h3 className="text-[16px] leading-[22px] font-semibold text-[var(--heading)] truncate">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[13px] leading-[18px] text-[var(--secondary)] truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="flex items-center gap-1.5 shrink-0">{actions}</div>}
        </div>

        {badges && <div className="flex flex-wrap items-center gap-1.5">{badges}</div>}
        {description && (
          <p className="text-[13px] leading-[19px] text-[var(--secondary)] line-clamp-2">
            {description}
          </p>
        )}

        {meta && meta.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1 text-[12px]">
            {meta.map((item) => (
              <div key={item.id} className="min-w-0">
                <dt className="text-[var(--muted)] truncate">{item.label}</dt>
                <dd className="font-medium text-[var(--text)] truncate tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {footer && <div className="pt-3 border-t border-[var(--divider)]">{footer}</div>}
    </Card>
  );
}
