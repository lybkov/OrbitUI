import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SegmentedOption<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  "aria-label"?: string;
  className?: string;
  fullWidth?: boolean;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  "aria-label": ariaLabel,
  className,
  fullWidth = false,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-[3px] rounded-full bg-[var(--input)] p-[3px] min-h-[44px] md:min-h-[var(--button-h)] max-w-full overflow-x-auto orb-scrollbar",
        fullWidth && "w-full",
        className,
      )}
    >
      {options.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={selected}
            disabled={opt.disabled}
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-full px-3 min-h-[44px] md:min-h-[calc(var(--button-h)-6px)] text-[13px] leading-[18px] font-medium whitespace-nowrap shrink-0 transition-[background-color,color] duration-[120ms] ease-[var(--ease)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
              fullWidth && "flex-1",
              selected
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "bg-transparent text-[var(--secondary)] hover:text-[var(--text)]",
            )}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
