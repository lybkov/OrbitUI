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
      className="w-[260px] !p-2.5 !rounded-[16px]"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] text-[13px] font-semibold inline-flex items-center justify-center shrink-0"
          >
            {getUserInitials(userName)}
          </span>
          <div className="min-w-0">
            <p className="text-[14px] leading-[18px] font-semibold text-[var(--text)] truncate">
              {userName}
            </p>
            <p className="text-[12px] leading-[16px] text-[var(--muted)] truncate">
              {roleLabel}
            </p>
          </div>
        </div>

        <div className="h-px bg-[var(--divider)]" />

        <p className="px-2 pt-1 text-[12px] leading-[16px] font-medium text-[var(--muted)]">
          Оформление
        </p>

        <div className="space-y-0.5" role="radiogroup" aria-label="Выбор темы">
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
                  "w-full min-h-[44px] px-2.5 rounded-[10px] flex items-center gap-2.5 text-left transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent-ink)] font-medium"
                    : "text-[var(--text)] hover:bg-[var(--input)]",
                )}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="flex-1 min-w-0 text-[14px] leading-[20px] truncate">
                  {opt.label}
                  {opt.sub && (
                    <span className="ml-1.5 text-[12px] font-normal text-[var(--muted)]">
                      ({opt.sub})
                    </span>
                  )}
                </span>
                {active && <Check className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="h-px bg-[var(--divider)]" />

        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onLogout();
          }}
          className="w-full min-h-[44px] px-2.5 rounded-[10px] flex items-center gap-2.5 text-[14px] leading-[20px] font-medium text-[var(--danger)] hover:bg-[var(--icon-danger-bg)]/55 transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Выйти</span>
        </button>
      </div>
    </Popover>
  );
}
