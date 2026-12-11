import { cn } from "../lib/cn";
import { getUserInitials } from "./ProfileMenu";

export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  name?: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "w-7 h-7 text-[11px]",
  md: "w-9 h-9 text-[13px]",
  lg: "w-12 h-12 text-[16px]",
};

export function Avatar({ name = "?", src, size = "md", className }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          "rounded-full object-cover shrink-0 border border-[var(--border)]",
          SIZE_CLASSES[size],
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        "rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold inline-flex items-center justify-center shrink-0 select-none",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getUserInitials(name)}
    </span>
  );
}
