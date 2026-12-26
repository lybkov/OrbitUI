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
        "orb:inline-grid orb:place-items-center orb:min-w-[44px] orb:min-h-[44px] orb:md:min-w-[18px] orb:md:min-h-[18px] orb:-m-[13px] orb:md:m-0 orb:bg-transparent orb:border-0 orb:p-0 orb:cursor-pointer orb:shrink-0 orb:disabled:opacity-55 orb:disabled:cursor-not-allowed",
        !label && className,
      )}
    >
      <span
        data-state={checked === "indeterminate" ? "indeterminate" : checked ? "checked" : "unchecked"}
        className={cn(
          "checkbox-control",
          error && "orb:!border-[var(--danger)]",
        )}
      >
        <CheckboxPrimitive.Indicator className="orb:grid orb:place-items-center">
          {checked === "indeterminate" ? (
            <Minus className="orb:w-3 orb:h-3" strokeWidth={2.25} aria-hidden="true" />
          ) : (
            <Check className="orb:w-[13px] orb:h-[13px]" strokeWidth={2.25} aria-hidden="true" />
          )}
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  );

  if (!label) return control;

  return (
    <div className={cn("orb:flex orb:flex-col orb:gap-1", className)}>
      <div className="checkbox-field">
        {control}
        <label
          htmlFor={controlId}
          className={cn(
            "orb:min-w-0 orb:flex-1 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:select-none orb:cursor-pointer orb:break-words",
            disabled && "orb:opacity-55 orb:cursor-not-allowed",
          )}
        >
          <span className="orb:block">{label}</span>
          {description && (
            <span className="orb:block orb:text-[12px] orb:leading-[18px] orb:text-[var(--muted)]">
              {description}
            </span>
          )}
        </label>
      </div>
      {error && (
        <p role="alert" className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--danger)] orb:pl-7">
          {error}
        </p>
      )}
    </div>
  );
}
