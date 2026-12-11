import { Check, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { ThemeMode, useTheme } from "../theme/ThemeProvider";
import { Popover } from "./Popover";

export interface ProfileMenuProps {
  userName: string;
  roleLabel?: string;
  onLogout: () => void;
  trigger: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}

export function getUserInitials(name?: string | null): string {
  const clean = name?.trim();
  if (!clean) return "П";
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase() || "П";
  }
  return (parts[0]?.[0] ?? "П").toUpperCase();
}

export function ProfileMenu({
  userName,
  roleLabel = "Учётная запись",
  onLogout,
  trigger,
  side = "right",
  align = "end",
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const { theme, resolvedTheme, setThemeMode } = useTheme();

  const themeOptions: { id: ThemeMode; label: string; sub?: string; icon: typeof Sun }[] = [
    { id: "light", label: "Светлая", icon: Sun },
    { id: "dark", label: "Тёмная", icon: Moon },
    {
      id: "system",
      label: "Системная",
      sub: resolvedTheme === "dark" ? "Тёмная" : "Светлая",
      icon: Monitor,
    },
  ];

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      side={side}
      align={align}
      trigger={trigger}
      className="orb:w-[260px] orb:!p-2.5 orb:!rounded-[16px]"
    >
      <div className="orb:space-y-1.5">
        <div className="orb:flex orb:items-center orb:gap-2.5 orb:px-2 orb:py-1.5">
          <span
            aria-hidden="true"
            className="orb:w-8 orb:h-8 orb:rounded-full orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:text-[13px] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center orb:shrink-0"
          >
            {getUserInitials(userName)}
          </span>
          <div className="orb:min-w-0">
            <p className="orb:text-[14px] orb:leading-[18px] orb:font-semibold orb:text-[var(--text)] orb:truncate">
              {userName}
            </p>
            <p className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] orb:truncate">
              {roleLabel}
            </p>
          </div>
        </div>

        <div className="orb:h-px orb:bg-[var(--divider)]" />

        <p className="orb:px-2 orb:pt-1 orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--muted)]">
          Оформление
        </p>

        <div className="orb:space-y-0.5" role="radiogroup" aria-label="Выбор темы">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setThemeMode(opt.id)}
                className={cn(
                  "orb:w-full orb:min-h-[44px] orb:px-2.5 orb:rounded-[10px] orb:flex orb:items-center orb:gap-2.5 orb:text-left orb:transition-colors orb:cursor-pointer",
                  active
                    ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:font-medium"
                    : "orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
                )}
              >
                <Icon className="orb:w-5 orb:h-5 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="orb:flex-1 orb:min-w-0 orb:text-[14px] orb:leading-[20px] orb:truncate">
                  {opt.label}
                  {opt.sub && (
                    <span className="orb:ml-1.5 orb:text-[12px] orb:font-normal orb:text-[var(--muted)]">
                      ({opt.sub})
                    </span>
                  )}
                </span>
                {active && <Check className="orb:w-4 orb:h-4 orb:shrink-0" strokeWidth={2} aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="orb:h-px orb:bg-[var(--divider)]" />

        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onLogout();
          }}
          className="orb:w-full orb:min-h-[44px] orb:px-2.5 orb:rounded-[10px] orb:flex orb:items-center orb:gap-2.5 orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--danger)] orb:hover:bg-[var(--icon-danger-bg)]/55 orb:transition-colors orb:cursor-pointer"
        >
          <LogOut className="orb:w-5 orb:h-5 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Выйти</span>
        </button>
      </div>
    </Popover>
  );
}
