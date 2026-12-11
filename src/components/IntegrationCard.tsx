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
    <Card className={cn("orb:space-y-4", className)}>
      <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
        <div className="orb:flex orb:items-start orb:gap-3 orb:min-w-0">
          {icon && <IconTile icon={icon} size="md" tone={iconTone} />}
          <div className="orb:min-w-0 orb:space-y-0.5">
            <div className="orb:flex orb:items-center orb:gap-2 orb:flex-wrap">
              <h3 className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)]">
                {title}
              </h3>
              {statusLabel && <Badge tone={statusTone}>{statusLabel}</Badge>}
            </div>
            {description && (
              <p className="orb:text-[13px] orb:leading-[19px] orb:text-[var(--secondary)]">{description}</p>
            )}
          </div>
        </div>

        <div className="orb:flex orb:items-center orb:gap-2 orb:shrink-0">
          {actions}
          {collapsible && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Свернуть" : "Развернуть"}
              className="orb:w-8 orb:h-8 orb:rounded-[10px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
            >
              <ChevronDown
                className={cn("orb:w-4 orb:h-4 orb:transition-transform", open && "orb:rotate-180")}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {alert && <Alert tone={alert.tone ?? "info"}>{alert.message}</Alert>}

      {(!collapsible || open) && children && (
        <div className="orb:pt-2 orb:border-t orb:border-[var(--divider)] orb:space-y-4">{children}</div>
      )}
    </Card>
  );
}
