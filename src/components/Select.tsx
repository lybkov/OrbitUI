import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { Children, isValidElement, ReactNode, Ref } from "react";
import { cn } from "../lib/cn";
import { useOverlayLayer } from "../lib/overlayLayer";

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
  const { zIndex, portalContainer } = useOverlayLayer();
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
          "orb:w-full orb:min-h-[44px] orb:md:min-h-[var(--input-h)] orb:rounded-[12px] orb:border orb:bg-[var(--input)] orb:pl-3.5 orb:pr-3 orb:py-2 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:flex orb:items-center orb:justify-between orb:gap-2 orb:text-left orb:outline-none orb:transition-colors orb:duration-[120ms] orb:cursor-pointer orb:disabled:opacity-55 orb:disabled:cursor-not-allowed orb:data-[placeholder]:text-[var(--muted)]",
          error
            ? "orb:border-[var(--danger)]"
            : "orb:border-[var(--border)] orb:focus:border-[var(--accent-ink)] orb:focus-visible:ring-2 orb:focus-visible:ring-[var(--accent)]/30",
          className,
        )}
      >
        <span className="orb:truncate orb:flex-1">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal container={portalContainer ?? undefined}>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          style={{ zIndex }}
          className="orb-popover orb:min-w-[var(--radix-select-trigger-width)] orb:max-w-[min(420px,calc(100vw-24px))] orb:max-h-[300px] orb:rounded-[14px] orb:p-[6px] orb:outline-none orb:overflow-hidden"
        >
          <SelectPrimitive.Viewport className="orb:p-0.5 orb:max-h-[280px] orb:overflow-y-auto orb-scrollbar">
            {resolvedOptions.map((opt) => {
              const itemVal = opt.value === "" ? EMPTY_SENTINEL : opt.value;
              return (
                <SelectPrimitive.Item
                  key={itemVal}
                  value={itemVal}
                  disabled={opt.disabled}
                  className="orb:relative orb:flex orb:items-center orb:gap-2 orb:min-h-[36px] orb:pl-8 orb:pr-3 orb:py-1.5 orb:rounded-[10px] orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:outline-none orb:cursor-pointer orb:select-none orb:transition-colors orb:data-[highlighted]:bg-[var(--input)] orb:data-[state=checked]:text-[var(--accent-ink)] orb:data-[state=checked]:font-medium orb:data-[disabled]:opacity-50 orb:data-[disabled]:cursor-not-allowed"
                >
                  <SelectPrimitive.ItemIndicator className="orb:absolute orb:left-2.5 orb:flex orb:items-center orb:justify-center orb:text-[var(--accent-ink)]">
                    <Check className="orb:w-4 orb:h-4" strokeWidth={2} aria-hidden="true" />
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
    <div className="orb:flex orb:flex-col orb:gap-1.5">
      {label && (
        <label htmlFor={id} className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)]">
          {label}
        </label>
      )}
      {selectEl}
      {error && (
        <p role="alert" className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
