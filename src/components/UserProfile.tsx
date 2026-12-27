import { ChevronsUpDown } from "lucide-react";
import { cn } from "../lib/cn";
import { Avatar } from "./Avatar";
import { ProfileMenu, getUserInitials } from "./ProfileMenu";
import { resolveServiceStatusSummary, ServiceStatusProps } from "./ServiceStatus";

export interface UserProfileProps {
  userName: string;
  roleLabel?: string;
  avatarUrl?: string | null;
  onLogout: () => void;
  onEditProfile?: () => void;
  editProfileLabel?: string;
  profileUrl?: string;
  serviceStatus?: ServiceStatusProps;
  collapsed?: boolean;
  loading?: boolean;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  showArrow?: boolean;
  className?: string;
}

export function UserProfile({ userName, roleLabel = "Учётная запись", avatarUrl, onLogout, onEditProfile, profileUrl,
  serviceStatus, collapsed = false, loading = false, side = "right", align = "end", showArrow = true, className }: UserProfileProps) {
  const displayName = loading ? "\u00a0" : userName || "Профиль";
  const displayRole = loading ? "\u00a0" : roleLabel;
  const statusSummary = !loading && serviceStatus ? resolveServiceStatusSummary(serviceStatus) : null;
  const indicatorTone = statusSummary?.indicatorTone ?? "none";
  const indicatorClass =
    indicatorTone === "error"
      ? "orb:bg-[var(--danger)]"
      : indicatorTone === "warning"
        ? "orb:bg-[var(--warning)]"
        : indicatorTone === "unknown"
          ? "orb:bg-[var(--muted)]"
          : null;
  const indicatorLabel =
    indicatorTone === "error"
      ? "Критическая ошибка системы"
      : indicatorTone === "warning"
        ? "Предупреждение о состоянии системы"
        : indicatorTone === "unknown"
          ? "Статус системы неизвестен"
          : undefined;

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
      <span className="orb:relative orb:inline-flex orb:shrink-0">
        <Avatar name={displayName.trim() || "П"} src={avatarUrl} size="sm" className="orb:!w-8 orb:!h-8" />
        {indicatorClass && (
          <span
            data-status-indicator={indicatorTone}
            aria-label={indicatorLabel}
            className={cn(
              "orb:absolute orb:-bottom-0.5 orb:-right-0.5 orb:w-2.5 orb:h-2.5 orb:rounded-full orb:ring-2 orb:ring-[var(--bg)]",
              indicatorClass,
            )}
          />
        )}
      </span>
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

  return <ProfileMenu userName={displayName} roleLabel={displayRole} avatarUrl={avatarUrl} profileUrl={profileUrl} onEditProfile={onEditProfile} onLogout={onLogout} serviceStatus={serviceStatus} trigger={trigger} side={side} align={align} showArrow={showArrow} />;
}
export { getUserInitials };
