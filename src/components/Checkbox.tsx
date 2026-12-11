import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { useId } from "react";
import { cn } from "../lib/cn";

export interface CheckboxProps {
  checked?: boolean | "indeterminate";
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  error?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
  className?: string;
}

export function Checkbox({
  checked = false,
  onCheckedChange,
  disabled = false,
  label,
  description,
  error,
  id,
  name,
  "aria-label": ariaLabel,
  className,
}: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;

  const control = (
    <CheckboxPrimitive.Root
      id={controlId}
      name={name}
      checked={checked}
      disabled={disabled}
      aria-label={!label ? ariaLabel : undefined}
      onCheckedChange={(val) => onCheckedChange?.(val === true)}
      className={cn(
        "checkbox-control cursor-pointer shrink-0",
        error && "!border-[var(--danger)]",
        !label && className,
      )}
    >
      <CheckboxPrimitive.Indicator className="grid place-items-center">
        {checked === "indeterminate" ? (
          <Minus className="w-3 h-3" strokeWidth={2.25} aria-hidden="true" />
        ) : (
          <Check className="w-[13px] h-[13px]" strokeWidth={2.25} aria-hidden="true" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label) return control;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="checkbox-field">
        {control}
        <label
          htmlFor={controlId}
          className={cn(
            "min-w-0 flex-1 text-[14px] leading-[20px] text-[var(--text)] select-none cursor-pointer break-words",
            disabled && "opacity-55 cursor-not-allowed",
          )}
        >
          <span className="block">{label}</span>
          {description && (
            <span className="block text-[12px] leading-[18px] text-[var(--muted)]">
              {description}
            </span>
          )}
        </label>
      </div>
      {error && (
        <p role="alert" className="text-[12px] leading-[18px] text-[var(--danger)] pl-7">
          {error}
        </p>
      )}
    </div>
  );
}
