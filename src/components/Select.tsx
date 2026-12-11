import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { Children, isValidElement, ReactNode, Ref } from "react";
import { cn } from "../lib/cn";

const EMPTY_SENTINEL = "__orb_empty__";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  label?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  "aria-label"?: string;
  className?: string;
  options?: readonly SelectOption[];
  children?: ReactNode;
  onValueChange?: (value: string) => void;
  onChange?: (event: { target: { value: string; name?: string } }) => void;
  ref?: Ref<HTMLButtonElement>;
}

function extractOptionsFromChildren(children: ReactNode): SelectOption[] {
  const result: SelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(child)) {
      return;
    }
    if (child.type === "option") {
      const rawVal = child.props.value !== undefined ? String(child.props.value) : String(child.props.children ?? "");
      const label =
        typeof child.props.children === "string" || typeof child.props.children === "number"
          ? String(child.props.children)
          : rawVal;
      result.push({
        value: rawVal,
        label,
        disabled: Boolean(child.props.disabled),
      });
    }
  });
  return result;
}

function toInternalValue(val: string | undefined): string | undefined {
  if (val === undefined) return undefined;
  return val === "" ? EMPTY_SENTINEL : val;
}

function fromInternalValue(val: string): string {
  return val === EMPTY_SENTINEL ? "" : val;
}

export function Select({
  id,
  label,
  error,
  value,
  defaultValue,
  placeholder,
  disabled,
  required,
  name,
  "aria-label": ariaLabel,
  className,
  options,
  children,
  onValueChange,
  onChange,
  ref,
}: SelectProps) {
  const resolvedOptions = options ?? extractOptionsFromChildren(children);
  const internalValue = toInternalValue(value);
  const internalDefaultValue = toInternalValue(defaultValue);

  const handleValueChange = (nextInternal: string) => {
    const nextValue = fromInternalValue(nextInternal);
    onValueChange?.(nextValue);
    onChange?.({ target: { value: nextValue, name } });
  };

  const selectEl = (
    <SelectPrimitive.Root
      value={internalValue}
      defaultValue={internalDefaultValue}
      disabled={disabled}
      required={required}
      name={name}
      onValueChange={handleValueChange}
    >
      <SelectPrimitive.Trigger
        ref={ref}
        id={id}
        aria-label={ariaLabel}
        aria-invalid={Boolean(error) || undefined}
        className={cn(
          "w-full min-h-[44px] md:min-h-[var(--input-h)] rounded-[12px] border bg-[var(--input)] pl-3.5 pr-3 py-2 text-[14px] leading-[20px] text-[var(--text)] flex items-center justify-between gap-2 text-left outline-none transition-colors duration-[120ms] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed data-[placeholder]:text-[var(--muted)]",
          error
            ? "border-[var(--danger)]"
            : "border-[var(--border)] focus:border-[var(--accent-ink)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30",
          className,
        )}
      >
        <span className="truncate flex-1">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            className="w-4 h-4 text-[var(--muted)] shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="orb-popover z-[var(--z-menu)] min-w-[var(--radix-select-trigger-width)] max-w-[min(420px,calc(100vw-24px))] max-h-[300px] rounded-[14px] p-[6px] outline-none overflow-hidden"
        >
          <SelectPrimitive.Viewport className="p-0.5 max-h-[280px] overflow-y-auto">
            {resolvedOptions.map((opt) => {
              const itemVal = opt.value === "" ? EMPTY_SENTINEL : opt.value;
              return (
                <SelectPrimitive.Item
                  key={itemVal}
                  value={itemVal}
                  disabled={opt.disabled}
                  className="relative flex items-center gap-2 min-h-[36px] pl-8 pr-3 py-1.5 rounded-[10px] text-[14px] leading-[20px] text-[var(--text)] outline-none cursor-pointer select-none transition-colors data-[highlighted]:bg-[var(--input)] data-[state=checked]:text-[var(--accent-ink)] data-[state=checked]:font-medium data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed"
                >
                  <SelectPrimitive.ItemIndicator className="absolute left-2.5 flex items-center justify-center text-[var(--accent-ink)]">
                    <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              );
            })}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );

  if (!label && !error) return selectEl;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[14px] leading-[20px] font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      {selectEl}
      {error && (
        <p role="alert" className="text-[12px] leading-[18px] text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
