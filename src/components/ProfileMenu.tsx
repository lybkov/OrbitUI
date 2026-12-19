import { LogOut } from "lucide-react";
import { ReactNode, useState } from "react";
import { Avatar } from "./Avatar";
import { Popover } from "./Popover";

export interface ProfileMenuProps {
  userName: string;
  roleLabel?: string;
  avatarUrl?: string | null;
  profileUrl?: string;
  onEditProfile?: () => void;
  onLogout: () => void;
  trigger: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}

export function getUserInitials(name?: string | null): string {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return (parts.length > 1 ? `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}` : parts[0]?.[0] ?? "П").toUpperCase();
}

export function ProfileMenuContent({ userName, roleLabel = "Учётная запись", avatarUrl, profileUrl, onEditProfile, onLogout }: Omit<ProfileMenuProps, "trigger" | "side" | "align">) {
  let safeUrl: string | undefined;
  try { const url = new URL(profileUrl ?? ""); if (url.protocol === "https:" && !url.username && !url.password) safeUrl = url.href; } catch { /* Optional account link. */ }
  const profile = <><Avatar name={userName} src={avatarUrl} size="sm" /><span className="orb:min-w-0 orb:flex-1"><span className="orb:block orb:font-semibold orb:truncate">{userName}</span><span className="orb:block orb:text-xs orb:text-[var(--muted)] orb:truncate">{roleLabel}</span></span></>;
  const style = "orb:w-full orb:min-h-12 orb:flex orb:items-center orb:gap-3 orb:p-2 orb:rounded-[var(--r-md)] orb:text-left orb:text-sm orb:text-[var(--text)] orb:hover:bg-[var(--input)]";
  return <div className="orb:space-y-2">
    {safeUrl ? <a href={safeUrl} target="_blank" rel="noopener noreferrer" className={style}>{profile}</a> : <button type="button" className={style} onClick={onEditProfile} disabled={!onEditProfile}>{profile}</button>}
    <div role="separator" className="orb:h-px orb:bg-[var(--divider)]" />
    <button type="button" onClick={onLogout} className="orb:w-full orb:min-h-12 orb:flex orb:items-center orb:gap-3 orb:p-2 orb:rounded-[var(--r-md)] orb:text-sm orb:text-[var(--danger)] orb:hover:bg-[var(--input)]"><LogOut size={18} aria-hidden="true" />Выйти</button>
  </div>;
}

export function ProfileMenu({ trigger, side = "right", align = "end", ...props }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  return <Popover open={open} onOpenChange={setOpen} trigger={trigger} side={side} align={align} className="orb:w-[260px] orb:p-2.5">
    <ProfileMenuContent {...props} onLogout={() => { setOpen(false); props.onLogout(); }} />
  </Popover>;
}
