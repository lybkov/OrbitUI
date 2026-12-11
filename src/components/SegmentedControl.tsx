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
        "orb:inline-flex orb:items-center orb:gap-[3px] orb:rounded-full orb:bg-[var(--input)] orb:p-[3px] orb:min-h-[44px] orb:md:min-h-[var(--button-h)] orb:max-w-full orb:overflow-x-auto orb-scrollbar",
        fullWidth && "orb:w-full",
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
              "orb:inline-flex orb:items-center orb:justify-center orb:gap-1.5 orb:rounded-full orb:px-3 orb:min-h-[44px] orb:md:min-h-[calc(var(--button-h)-6px)] orb:text-[13px] orb:leading-[18px] orb:font-medium orb:whitespace-nowrap orb:shrink-0 orb:transition-[background-color,color] orb:duration-[120ms] orb:ease-[var(--ease)] orb:cursor-pointer orb:disabled:opacity-50 orb:disabled:cursor-not-allowed",
              fullWidth && "orb:flex-1",
              selected
                ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                : "orb:bg-transparent orb:text-[var(--secondary)] orb:hover:text-[var(--text)]",
            )}
          >
            {opt.icon}
            <span className="orb:truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
