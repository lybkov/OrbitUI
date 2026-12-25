import { SettingsSectionTitleContext } from "../lib/settingsSection";
import { LucideIcon } from "lucide-react";
import { ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import { CardHeader } from "./CardHeader";
import { IconTile, IconTileTone } from "./IconTile";

export interface SettingsGroupProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconTone?: IconTileTone;
  end?: ReactNode;
  dividers?: boolean;
  children: ReactNode;
  className?: string;
}

export function SettingsGroup({
  title,
  description,
  icon,
  iconTone = "accent",
  end,
  dividers = true,
  children,
  className,
}: SettingsGroupProps) {
  const sectionTitle = useContext(SettingsSectionTitleContext);
  return (
    <section
      className={cn(
        "orb-card orb:!p-0 orb:!rounded-[16px] orb:overflow-hidden",
        className,
      )}
    >
      {sectionTitle !== title && (
        <div className="orb:px-4 orb:md:px-6 orb:py-3.5 orb:border-b orb:border-[var(--divider)]">
          <CardHeader
            title={title}
            description={description}
            icon={
              icon ? (
                <IconTile icon={icon} size="lg" tone={iconTone} />
              ) : undefined
            }
            end={end}
          />
        </div>
      )}
      <div className={dividers ? "orb:divide-y orb:divide-[var(--divider)]" : undefined}>{children}</div>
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
        "orb:min-h-[var(--settings-h)] orb:px-4 orb:md:px-6 orb:py-3.5 orb:flex orb:flex-col orb:sm:flex-row orb:sm:items-center orb:justify-between orb:gap-3",
        className,
      )}
    >
      <div className="orb:flex orb:items-start orb:sm:items-center orb:gap-3 orb:min-w-0 orb:flex-1">
        {icon && <IconTile icon={icon} size="md" tone={iconTone} />}
        <div className="orb:min-w-0 orb:flex-1">
          <div className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)]">
            {title}
          </div>
          {subtitle && (
            <div className="orb:mt-0.5 orb:text-[12px] orb:leading-[18px] orb:text-[var(--muted)]">
              {subtitle}
            </div>
          )}
          {children}
        </div>
      </div>
      {control && <div className="orb:shrink-0 orb:sm:pl-4">{control}</div>}
    </div>
  );
}
