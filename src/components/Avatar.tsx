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
  sm: "orb:w-7 orb:h-7 orb:text-[11px]",
  md: "orb:w-9 orb:h-9 orb:text-[13px]",
  lg: "orb:w-12 orb:h-12 orb:text-[16px]",
};

export function Avatar({ name = "?", src, size = "md", className }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          "orb:rounded-full orb:object-cover orb:shrink-0 orb:border orb:border-[var(--border)]",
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
        "orb:rounded-full orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:font-semibold orb:inline-flex orb:items-center orb:justify-center orb:shrink-0 orb:select-none",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getUserInitials(name)}
    </span>
  );
}
