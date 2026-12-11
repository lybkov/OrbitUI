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
        "inline-flex items-center gap-1.5 min-h-[28px] rounded-[8px] bg-[var(--input)] border border-[var(--border)] px-[9px] py-1 text-[12px] leading-[16px] font-medium text-[var(--text)]",
        className,
      )}
    >
      <span className="truncate max-w-[220px]">{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="inline-flex items-center justify-center w-5 h-5 rounded-[6px] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
