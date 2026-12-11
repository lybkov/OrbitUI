import { X } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface ChipProps {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
}

export function Chip({
  children,
  onRemove,
  removeLabel = "Удалить фильтр",
  className,
}: ChipProps) {
  return (
    <span
      className={cn(
        "orb:inline-flex orb:items-center orb:gap-1.5 orb:min-h-[28px] orb:rounded-[8px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:px-[9px] orb:py-1 orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--text)]",
        className,
      )}
    >
      <span className="orb:truncate orb:max-w-[220px]">{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="orb:inline-flex orb:items-center orb:justify-center orb:w-5 orb:h-5 orb:rounded-[6px] orb:text-[var(--muted)] orb:hover:text-[var(--text)] orb:hover:bg-[var(--raised)] orb:transition-colors orb:cursor-pointer"
        >
          <X className="orb:w-3.5 orb:h-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
