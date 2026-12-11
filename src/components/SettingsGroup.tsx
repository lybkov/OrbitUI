import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { CardHeader } from "./CardHeader";
import { IconTile, IconTileTone } from "./IconTile";

export interface SettingsGroupProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconTone?: IconTileTone;
  end?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SettingsGroup({
  title,
  description,
  icon,
  iconTone = "accent",
  end,
  children,
  className,
}: SettingsGroupProps) {
  return (
    <section className={cn("orb-card !p-0 !rounded-[16px] overflow-hidden", className)}>
      <div className="px-4 md:px-6 py-4 border-b border-[var(--divider)]">
        <CardHeader
          title={title}
          description={description}
          icon={icon ? <IconTile icon={icon} size="lg" tone={iconTone} /> : undefined}
          end={end}
        />
      </div>
      <div className="divide-y divide-[var(--divider)]">{children}</div>
    </section>
  );
}

export const SettingsCard = SettingsGroup;

export interface SettingRowProps {
  icon?: LucideIcon;
  iconTone?: IconTileTone;
  title: string;
  subtitle?: string;
  control?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function SettingRow({
  icon,
  iconTone = "neutral",
  title,
  subtitle,
  control,
  children,
  className,
}: SettingRowProps) {
  return (
    <div
      className={cn(
        "min-h-[var(--settings-h)] px-4 md:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
        className,
      )}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
        {icon && <IconTile icon={icon} size="md" tone={iconTone} />}
        <div className="min-w-0 flex-1">
          <div className="text-[14px] leading-[20px] font-medium text-[var(--text)]">{title}</div>
          {subtitle && (
            <div className="mt-0.5 text-[12px] leading-[18px] text-[var(--muted)]">{subtitle}</div>
          )}
          {children}
        </div>
      </div>
      {control && <div className="shrink-0 sm:pl-4">{control}</div>}
    </div>
  );
}
