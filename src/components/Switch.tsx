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
        "orb:relative orb:inline-flex orb:min-h-[44px] orb:min-w-[44px] orb:md:min-h-0 orb:md:min-w-0 orb:shrink-0 orb:items-center orb:justify-center orb:bg-transparent orb:border-0 orb:p-0 orb:cursor-pointer orb:disabled:opacity-50 orb:disabled:cursor-not-allowed",
        !label && className,
      )}
    >
      <span
        className={cn(
          "orb:relative orb:inline-flex orb:h-[25px] orb:w-[42px] orb:items-center orb:rounded-full orb:border orb:p-[3px] orb:transition-colors orb:duration-[180ms] orb:ease-[var(--ease)]",
          checked
            ? "orb:bg-[var(--accent-solid)] orb:border-transparent"
            : "orb:bg-[var(--input)] orb:border-[var(--border)]",
        )}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            "orb:block orb:h-[19px] orb:w-[19px] orb:rounded-full orb:bg-[var(--on-accent)] orb:shadow-sm orb:transition-transform orb:duration-[180ms] orb:ease-[var(--ease)]",
            checked ? "orb:translate-x-[17px]" : "orb:translate-x-0 orb:bg-[var(--raised)]",
          )}
        />
      </span>
    </SwitchPrimitive.Root>
  );

  if (!label) return switchEl;

  return (
    <div className={cn("orb:flex orb:items-center orb:justify-between orb:gap-3 orb:min-h-[44px]", className)}>
      <label htmlFor={controlId} className="orb:cursor-pointer orb:select-none orb:min-w-0">
        <span className="orb:block orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)]">
          {label}
        </span>
        {description && (
          <span className="orb:block orb:text-[12px] orb:leading-[18px] orb:text-[var(--muted)]">
            {description}
          </span>
        )}
      </label>
      {switchEl}
    </div>
  );
}
