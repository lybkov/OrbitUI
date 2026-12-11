import { AlertTriangle, CheckCircle2, Info, LucideIcon, XCircle } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { IconTile, IconTileTone } from "./IconTile";

export type AlertTone = "info" | "success" | "warning" | "danger";

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

const TONE_MAP: Record<
  AlertTone,
  {
    icon: LucideIcon;
    tileTone: IconTileTone;
    container: string;
  }
> = {
  info: {
    icon: Info,
    tileTone: "accent",
    container: "orb:border-[var(--border)] orb:bg-[var(--input)] orb:text-[var(--text)]",
  },
  success: {
    icon: CheckCircle2,
    tileTone: "success",
    container: "orb:border-[var(--success)]/30 orb:bg-[var(--icon-success-bg)]/45 orb:text-[var(--text)]",
  },
  warning: {
    icon: AlertTriangle,
    tileTone: "warning",
    container: "orb:border-[var(--warning)]/35 orb:bg-[var(--icon-warning-bg)]/45 orb:text-[var(--text)]",
  },
  danger: {
    icon: XCircle,
    tileTone: "danger",
    container: "orb:border-[var(--danger)]/40 orb:bg-[var(--icon-danger-bg)]/50 orb:text-[var(--danger)]",
  },
};

export function Alert({
  tone = "info",
  title,
  children,
  icon,
  action,
  className,
}: AlertProps) {
  const meta = TONE_MAP[tone];
  const Icon = icon ?? meta.icon;

  return (
    <div
      role="alert"
      className={cn(
        "orb:rounded-[16px] orb:border orb:p-3.5 orb:flex orb:items-start orb:gap-3 orb:text-[13px] orb:leading-[19px]",
        meta.container,
        className,
      )}
    >
      <IconTile icon={Icon} size="sm" tone={meta.tileTone} />
      <div className="orb:flex-1 orb:min-w-0 orb:pt-0.5 orb:space-y-0.5">
        {title && <p className="orb:font-semibold orb:text-[var(--heading)]">{title}</p>}
        <div>{children}</div>
      </div>
      {action && <div className="orb:shrink-0">{action}</div>}
    </div>
  );
}
