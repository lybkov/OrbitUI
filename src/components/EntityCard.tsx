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
        "orb:flex orb:flex-col orb:justify-between orb:gap-4 orb:transition-colors",
        onClick && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40",
        className,
      )}
    >
      <div className="orb:space-y-3">
        <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
          <div className="orb:flex orb:items-center orb:gap-3 orb:min-w-0">
            {icon ? (
              <div className="orb:shrink-0">{icon}</div>
            ) : avatarName || avatarSrc ? (
              <Avatar name={avatarName} src={avatarSrc} size="md" />
            ) : null}
            <div className="orb:min-w-0">
              <h3 className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
                {title}
              </h3>
              {subtitle && (
                <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)] orb:truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="orb:flex orb:items-center orb:gap-1.5 orb:shrink-0">{actions}</div>}
        </div>

        {badges && <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-1.5">{badges}</div>}
        {description && (
          <p className="orb:text-[13px] orb:leading-[19px] orb:text-[var(--secondary)] orb:line-clamp-2">
            {description}
          </p>
        )}

        {meta && meta.length > 0 && (
          <dl className="orb:grid orb:grid-cols-2 orb:gap-x-4 orb:gap-y-2 orb:pt-1 orb:text-[12px]">
            {meta.map((item) => (
              <div key={item.id} className="orb:min-w-0">
                <dt className="orb:text-[var(--muted)] orb:truncate">{item.label}</dt>
                <dd className="orb:font-medium orb:text-[var(--text)] orb:truncate tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {footer && <div className="orb:pt-3 orb:border-t orb:border-[var(--divider)]">{footer}</div>}
    </Card>
  );
}
