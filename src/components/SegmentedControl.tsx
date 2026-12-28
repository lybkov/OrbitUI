import { KeyboardEvent, ReactNode, useRef } from "react";
import { cn } from "../lib/cn";
import { Tooltip, TooltipProvider } from "./Tooltip";

export interface SegmentedOption<T extends string = string> {
  id: T;
  label: string;
  badge?: ReactNode;
  icon?: ReactNode;
  tooltip?: string;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  "aria-label"?: string;
  className?: string;
  fullWidth?: boolean;
  iconOnly?: boolean;
  size?: "default" | "compact";
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  "aria-label": ariaLabel,
  className,
  fullWidth = false,
  iconOnly = false,
  size = "default",
}: SegmentedControlProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const enabledIndices = options
      .map((opt, idx) => (opt.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length] ?? enabledIndices[0] ?? null;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex =
        enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length] ??
        enabledIndices[0] ??
        null;
    } else if (event.key === "Home") {
      event.preventDefault();
      nextIndex = enabledIndices[0] ?? null;
    } else if (event.key === "End") {
      event.preventDefault();
      nextIndex = enabledIndices[enabledIndices.length - 1] ?? null;
    }

    if (nextIndex !== null) {
      const targetOpt = options[nextIndex];
      if (targetOpt && !targetOpt.disabled) {
        buttonRefs.current[nextIndex]?.focus();
        if (targetOpt.id !== value) {
          onChange(targetOpt.id);
        }
      }
    }
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "glass orb:inline-flex orb:items-center orb:gap-[3px] orb:rounded-full orb:p-[3px] orb:max-w-full orb:overflow-x-auto orb-scrollbar orb:select-none",
        size === "compact"
          ? "orb:min-h-[36px]"
          : "orb:min-h-[44px] orb:md:min-h-[var(--button-h)]",
        fullWidth && "orb:w-full",
        className,
      )}
    >
      {options.map((opt, idx) => {
        const selected = opt.id === value;
        const showIconOnly = iconOnly && Boolean(opt.icon);
        const btn = (
          <button
            key={opt.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            aria-label={showIconOnly ? opt.label : undefined}
            aria-pressed={selected}
            disabled={opt.disabled}
            onClick={() => onChange(opt.id)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={cn(
              "orb:inline-flex orb:items-center orb:justify-center orb:gap-1.5 orb:rounded-full orb:text-[13px] orb:leading-[18px] orb:font-medium orb:whitespace-nowrap orb:shrink-0 orb:select-none orb:transition-[background-color,color,box-shadow] orb:duration-[150ms] orb:ease-[var(--ease)] orb:cursor-pointer orb:disabled:opacity-50 orb:disabled:cursor-not-allowed",
              size === "compact"
                ? "orb:min-h-[30px]"
                : "orb:min-h-[38px] orb:md:min-h-[calc(var(--button-h)-6px)]",
              showIconOnly ? "orb:px-2.5" : size === "compact" ? "orb:px-2.5" : "orb:px-3.5",
              fullWidth && "orb:flex-1",
              selected
                ? "orb:bg-[var(--raised)] orb:text-[var(--text)] orb:shadow-xs orb:border orb:border-[var(--border)]"
                : "orb:bg-transparent orb:border orb:border-transparent orb:text-[var(--secondary)] orb:hover:text-[var(--text)]",
            )}
          >
            {opt.icon}
            {!showIconOnly && <span className="orb:truncate">{opt.label}</span>}
            {!showIconOnly && opt.badge}
          </button>
        );
        if (showIconOnly || opt.tooltip) {
          return (
            <TooltipProvider key={opt.id}><Tooltip content={opt.tooltip ?? opt.label}>
              {btn}
            </Tooltip></TooltipProvider>
          );
        }
        return btn;
      })}
    </div>
  );
}
