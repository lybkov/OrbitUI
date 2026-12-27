import { Activity, LogOut } from "lucide-react";
import { ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { Avatar } from "./Avatar";
import { Popover } from "./Popover";
import { resolveServiceStatusSummary, ServiceStatusProps } from "./ServiceStatus";

export interface ProfileMenuProps {
  userName: string;
  roleLabel?: string;
  avatarUrl?: string | null;
  profileUrl?: string;
  onEditProfile?: () => void;
  onLogout: () => void;
  serviceStatus?: ServiceStatusProps;
  trigger: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  showArrow?: boolean;
}

export function getUserInitials(name?: string | null): string {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return (parts.length > 1 ? `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}` : parts[0]?.[0] ?? "П").toUpperCase();
}

export function ProfileMenuContent({
  userName,
  roleLabel = "Учётная запись",
  avatarUrl,
  profileUrl,
  onEditProfile,
  onLogout,
  serviceStatus,
  onClose,
}: Omit<ProfileMenuProps, "trigger" | "side" | "align"> & { onClose?: () => void }) {
  let safeUrl: string | undefined;
  try { const url = new URL(profileUrl ?? ""); if (url.protocol === "https:" && !url.username && !url.password) safeUrl = url.href; } catch { /* Optional account link. */ }
  const profile = <><Avatar name={userName} src={avatarUrl} size="sm" /><span className="orb:min-w-0 orb:flex-1"><span className="orb:block orb:font-semibold orb:truncate">{userName}</span><span className="orb:block orb:text-xs orb:text-[var(--muted)] orb:truncate">{roleLabel}</span></span></>;
  const style = "orb:w-full orb:min-h-12 orb:flex orb:items-center orb:gap-3 orb:p-2 orb:rounded-[var(--r-md)] orb:text-left orb:text-sm orb:text-[var(--text)] orb:hover:bg-[var(--input)]";

  const statusSummary = serviceStatus ? resolveServiceStatusSummary(serviceStatus) : null;
  const statusDotClass =
    statusSummary?.indicatorTone === "error"
      ? "orb:bg-[var(--danger)]"
      : statusSummary?.indicatorTone === "warning"
        ? "orb:bg-[var(--warning)]"
        : statusSummary?.indicatorTone === "unknown"
          ? "orb:bg-[var(--muted)]"
          : "orb:bg-[var(--success)]";

  const statusText = statusSummary
    ? statusSummary.indicatorTone === "unknown"
      ? statusSummary.state === "stale"
        ? "Данные устарели"
        : "Статус неизвестен"
      : statusSummary.problemCount > 0
        ? `Проблемы: ${statusSummary.problemCount}`
        : "Все системы работают"
    : null;

  return <div className="orb:space-y-2">
    {safeUrl ? <a href={safeUrl} target="_blank" rel="noopener noreferrer" className={style}>{profile}</a> : <button type="button" className={style} aria-label={onEditProfile ? "Редактировать профиль" : undefined} onClick={() => { onClose?.(); onEditProfile?.(); }} disabled={!onEditProfile}>{profile}</button>}
    {serviceStatus && statusSummary && statusText && (
      <>
        <div role="separator" className="orb:h-px orb:bg-[var(--divider)]" />
        <div className="orb:px-2 orb:py-1.5 orb:space-y-1.5">
          <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
            <span className="orb:text-xs orb:font-medium orb:text-[var(--text)] orb:truncate">
              {statusText}
            </span>
            <span
              className={cn("orb:w-2 orb:h-2 orb:rounded-full orb:shrink-0", statusDotClass)}
              aria-hidden="true"
            />
          </div>
          {serviceStatus.detail && (
            <p className="orb:text-[11px] orb:leading-[15px] orb:text-[var(--muted)] orb:truncate">
              {serviceStatus.detail}
            </p>
          )}
          {serviceStatus.onDiagnostics && (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                serviceStatus.onDiagnostics?.();
              }}
              className="orb:w-full orb:min-h-[36px] orb:flex orb:items-center orb:gap-2.5 orb:px-2 orb:py-1.5 orb:rounded-[var(--r-md)] orb:text-xs orb:font-medium orb:text-[var(--accent-ink)] orb:hover:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
            >
              <Activity size={15} aria-hidden="true" />
              <span>{serviceStatus.labels?.diagnostics ?? "Открыть диагностику"}</span>
            </button>
          )}
        </div>
      </>
    )}
    <div role="separator" className="orb:h-px orb:bg-[var(--divider)]" />
    <button type="button" onClick={onLogout} className="orb:w-full orb:min-h-12 orb:flex orb:items-center orb:gap-3 orb:p-2 orb:rounded-[var(--r-md)] orb:text-sm orb:text-[var(--danger)] orb:hover:bg-[var(--input)]"><LogOut size={18} aria-hidden="true" />Выйти</button>
  </div>;
}

export function ProfileMenu({ trigger, side = "right", align = "end", showArrow = true, ...props }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  return <Popover open={open} onOpenChange={setOpen} trigger={trigger} side={side} align={align} showArrow={showArrow} className="orb:w-[260px] orb:p-2.5">
    <ProfileMenuContent {...props} onClose={() => setOpen(false)} onLogout={() => { setOpen(false); props.onLogout(); }} />
  </Popover>;
}
