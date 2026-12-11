import { ChevronDown, LucideIcon } from "lucide-react";
import { ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { Alert, AlertTone } from "./Alert";
import { Badge, BadgeTone } from "./Badge";
import { Card } from "./Card";
import { IconTile, IconTileTone } from "./IconTile";

export interface IntegrationCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconTone?: IconTileTone;
  statusLabel?: string;
  statusTone?: BadgeTone;
  alert?: { tone?: AlertTone; message: string };
  collapsible?: boolean;
  defaultOpen?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function IntegrationCard({
  title,
  description,
  icon,
  iconTone = "accent",
  statusLabel,
  statusTone = "neutral",
  alert,
  collapsible = false,
  defaultOpen = true,
  actions,
  children,
  className,
}: IntegrationCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card className={cn("space-y-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {icon && <IconTile icon={icon} size="md" tone={iconTone} />}
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-[16px] leading-[22px] font-semibold text-[var(--heading)]">
                {title}
              </h3>
              {statusLabel && <Badge tone={statusTone}>{statusLabel}</Badge>}
            </div>
            {description && (
              <p className="text-[13px] leading-[19px] text-[var(--secondary)]">{description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {actions}
          {collapsible && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Свернуть" : "Развернуть"}
              className="w-8 h-8 rounded-[10px] inline-flex items-center justify-center text-[var(--secondary)] hover:bg-[var(--input)] transition-colors cursor-pointer"
            >
              <ChevronDown
                className={cn("w-4 h-4 transition-transform", open && "rotate-180")}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {alert && <Alert tone={alert.tone ?? "info"}>{alert.message}</Alert>}

      {(!collapsible || open) && children && (
        <div className="pt-2 border-t border-[var(--divider)] space-y-4">{children}</div>
      )}
    </Card>
  );
}
