import { Check, ChevronsUpDown, LogOut, Monitor, Moon, Pencil, Sun } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/cn";
import { ThemeMode, useOptionalTheme } from "../theme/ThemeProvider";
import { Avatar } from "./Avatar";
import { Popover } from "./Popover";
import { getUserInitials } from "./ProfileMenu";

export interface UserProfileProps {
  userName: string;
  roleLabel?: string;
  avatarUrl?: string | null;
  onLogout: () => void;
  onEditProfile?: () => void;
  editProfileLabel?: string;
  collapsed?: boolean;
  loading?: boolean;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  className?: string;
}

export function UserProfile({
  userName,
  roleLabel = "Учётная запись",
  avatarUrl,
  onLogout,
  onEditProfile,
  editProfileLabel = "Редактировать профиль",
  collapsed = false,
  loading = false,
  side = "right",
  align = "end",
  className,
}: UserProfileProps) {
  const [open, setOpen] = useState(false);
  const themeCtx = useOptionalTheme();
  const theme = themeCtx?.theme ?? "system";
  const resolvedTheme = themeCtx?.resolvedTheme ?? "light";
  const setThemeMode = themeCtx?.setThemeMode ?? (() => {});

  const displayName = loading ? "\u00a0" : userName || "Профиль";
  const displayRole = loading ? "\u00a0" : roleLabel;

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

  const trigger = (
    <button
      type="button"
      title={collapsed ? displayName.trim() || "Профиль" : undefined}
      aria-label={`Профиль: ${displayName.trim() || "Профиль"}`}
      aria-busy={loading || undefined}
      disabled={loading}
      className={cn(
        "orb:flex orb:items-center orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer",
        collapsed
          ? "orb:w-[52px] orb:h-[54px] orb:mx-auto orb:justify-center orb:rounded-[16px]"
          : "orb:min-h-[48px] orb:py-1.5 orb:px-3 orb:gap-2.5 orb:rounded-[14px] orb:w-full orb:text-left",
        loading && "orb:opacity-70 orb:pointer-events-none",
        className,
      )}
    >
      <Avatar name={displayName.trim() || "П"} src={avatarUrl} size="sm" className="orb:!w-8 orb:!h-8" />
      {!collapsed && (
        <>
          <span className="orb:flex-1 orb:min-w-0 orb:flex orb:flex-col orb:justify-center">
            <span
              className={cn(
                "orb:truncate orb:text-[14px] orb:leading-[18px] orb:font-medium",
                loading && "orb:bg-[var(--input)] orb:rounded orb:min-h-[14px]",
              )}
            >
              {displayName}
            </span>
            <span
              className={cn(
                "orb:truncate orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)]",
                loading && "orb:bg-[var(--input)] orb:rounded orb:min-h-[12px] orb:mt-0.5",
              )}
            >
              {displayRole}
            </span>
          </span>
          <ChevronsUpDown
            className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </>
      )}
    </button>
  );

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
          <Avatar name={displayName.trim() || "П"} src={avatarUrl} size="sm" className="orb:!w-8 orb:!h-8" />
          <div className="orb:min-w-0">
            <p className="orb:text-[14px] orb:leading-[18px] orb:font-semibold orb:text-[var(--text)] orb:truncate">
              {displayName}
            </p>
            <p className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] orb:truncate">
              {displayRole}
            </p>
          </div>
        </div>

        <div className="orb:h-px orb:bg-[var(--divider)]" />

        {onEditProfile && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEditProfile();
            }}
            className="orb:w-full orb:min-h-[44px] orb:px-2.5 orb:rounded-[10px] orb:flex orb:items-center orb:gap-2.5 orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
          >
            <Pencil className="orb:w-5 orb:h-5 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{editProfileLabel}</span>
          </button>
        )}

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

export { getUserInitials };
