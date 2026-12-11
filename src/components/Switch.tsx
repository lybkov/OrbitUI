import * as SwitchPrimitive from "@radix-ui/react-switch";
import { useId } from "react";
import { cn } from "../lib/cn";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  id?: string;
  "aria-label"?: string;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  description,
  id,
  "aria-label": ariaLabel,
  className,
}: SwitchProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;

  const switchEl = (
    <SwitchPrimitive.Root
      id={controlId}
      checked={checked}
      disabled={disabled}
      aria-label={!label ? ariaLabel : undefined}
      onCheckedChange={onCheckedChange}
      className={cn(
        "relative inline-flex h-[25px] w-[42px] shrink-0 items-center rounded-full border p-[3px] transition-colors duration-[180ms] ease-[var(--ease)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        checked
          ? "bg-[var(--accent-solid)] border-transparent"
          : "bg-[var(--input)] border-[var(--border)]",
        !label && className,
      )}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "block h-[19px] w-[19px] rounded-full bg-[var(--on-accent)] shadow-sm transition-transform duration-[180ms] ease-[var(--ease)]",
          checked ? "translate-x-[17px]" : "translate-x-0 bg-[var(--raised)]",
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!label) return switchEl;

  return (
    <div className={cn("flex items-center justify-between gap-3 min-h-[44px]", className)}>
      <label htmlFor={controlId} className="cursor-pointer select-none min-w-0">
        <span className="block text-[14px] leading-[20px] font-medium text-[var(--text)]">
          {label}
        </span>
        {description && (
          <span className="block text-[12px] leading-[18px] text-[var(--muted)]">
            {description}
          </span>
        )}
      </label>
      {switchEl}
    </div>
  );
}
