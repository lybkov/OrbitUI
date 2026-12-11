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
    container: "border-[var(--border)] bg-[var(--input)] text-[var(--text)]",
  },
  success: {
    icon: CheckCircle2,
    tileTone: "success",
    container: "border-[var(--success)]/30 bg-[var(--icon-success-bg)]/45 text-[var(--text)]",
  },
  warning: {
    icon: AlertTriangle,
    tileTone: "warning",
    container: "border-[var(--warning)]/35 bg-[var(--icon-warning-bg)]/45 text-[var(--text)]",
  },
  danger: {
    icon: XCircle,
    tileTone: "danger",
    container: "border-[var(--danger)]/40 bg-[var(--icon-danger-bg)]/50 text-[var(--danger)]",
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
        "rounded-[16px] border p-3.5 flex items-start gap-3 text-[13px] leading-[19px]",
        meta.container,
        className,
      )}
    >
      <IconTile icon={Icon} size="sm" tone={meta.tileTone} />
      <div className="flex-1 min-w-0 pt-0.5 space-y-0.5">
        {title && <p className="font-semibold text-[var(--heading)]">{title}</p>}
        <div>{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
