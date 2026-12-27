import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { Children, forwardRef, isValidElement, ReactNode, useId, useState } from "react";
import { InlineLoader } from "./FluidLoader";
import { cn } from "../lib/cn";
import { overlayGeometry, useOverlayAnchor, useOverlayLayer } from "../lib/overlayLayer";

const EMPTY_SENTINEL = "__orb_empty__";

export type SelectVariant = "compact" | "inline" | "field";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: ReactNode;
  group?: string;
}

export interface SelectProps {
  variant?: SelectVariant;
  width?: "content" | "full";
  loading?: boolean;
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

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    variant = "field",
    width,
    loading = false,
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
  },
  ref,
) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = selectId + "-error";
  const { zIndex, portalContainer } = useOverlayLayer();
  const resolvedOptions = options ?? extractOptionsFromChildren(children);
  const groups = resolvedOptions.reduce<{ name?: string; options: SelectOption[] }[]>((result, option) => {
    const previous = result[result.length - 1];
    if (previous && previous.name === option.group) previous.options.push(option);
    else result.push({ name: option.group, options: [option] });
    return result;
  }, []);
  const internalValue = toInternalValue(value);
  const internalDefaultValue = toInternalValue(defaultValue);

  const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(defaultValue);
  const currentValue = value ?? uncontrolledValue;
  const selectedOption = currentValue === undefined ? undefined : resolvedOptions.find((option) => option.value === currentValue);

  const handleValueChange = (nextInternal: string) => {
    const nextValue = fromInternalValue(nextInternal);
    setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
    onChange?.({ target: { value: nextValue, name } });
  };

  const [open, setOpen] = useState(false);
  const anchor = useOverlayAnchor(open, () => setOpen(false));
  const selectEl = (
    <SelectPrimitive.Root open={open} onOpenChange={setOpen}
      value={internalValue}
      defaultValue={internalDefaultValue}
      disabled={disabled || loading}
      required={required}
      name={name}
      onValueChange={handleValueChange}
    >
      <SelectPrimitive.Trigger
        ref={node => { anchor.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }}
        id={selectId}
        aria-label={ariaLabel}
        data-select-variant={variant}
        aria-busy={loading || undefined}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error) || undefined}
        className={cn(
          "orb:max-w-full orb:min-w-0 orb:min-h-[44px] orb:rounded-[12px] orb:border orb:bg-[var(--input)] orb:pl-3.5 orb:pr-3 orb:py-1 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:flex orb:items-center orb:justify-between orb:gap-2 orb:text-left orb:outline-none orb:transition-colors orb:duration-[120ms] orb:cursor-pointer orb:disabled:opacity-55 orb:disabled:cursor-not-allowed orb:data-[placeholder]:text-[var(--muted)]",
          error
            ? "orb:border-[var(--danger)]"
            : "orb:border-[var(--border)] orb:focus-visible:ring-2 orb:focus-visible:ring-[var(--accent-ink)]",
          (width ?? (variant === "field" ? "full" : "content")) === "full" ? "orb:w-full" : "orb:w-fit",
          variant === "field" ? "orb:md:min-h-[var(--input-h)]" : "orb:md:min-h-[var(--button-h)]",
          variant === "inline" && "orb:bg-transparent",
          className,
        )}
      >
        {selectedOption?.icon && <span aria-hidden="true" data-select-value-icon className="orb:shrink-0 orb:inline-flex orb:items-center">{selectedOption.icon}</span>}
        <span className="orb:truncate orb:flex-1">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        {loading && <InlineLoader size={16} />}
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
          {...overlayGeometry}
          style={{ zIndex }}
          className="orb-popover orb-select-menu orb:min-w-[var(--radix-select-trigger-width)] orb:max-w-[min(420px,calc(100vw-24px))] orb:max-h-[min(360px,var(--radix-select-content-available-height))] orb:p-[6px] orb:outline-none orb:overflow-hidden"
        >
          <SelectPrimitive.Viewport className="orb:p-0.5 orb:max-h-[min(340px,var(--radix-select-content-available-height))] orb:overflow-y-auto orb-scrollbar">
            {groups.map((group, groupIndex) => <SelectPrimitive.Group key={groupIndex}>
              {group.name && <SelectPrimitive.Label className="orb:px-3 orb:py-2 orb:text-xs orb:text-[var(--muted)]">{group.name}</SelectPrimitive.Label>}
              {group.options.map((opt) => {
              const itemVal = opt.value === "" ? EMPTY_SENTINEL : opt.value;
              return (
                <SelectPrimitive.Item
                  key={itemVal}
                  value={itemVal}
                  disabled={opt.disabled}
                  className="orb:relative orb:flex orb:items-center orb:gap-2 orb:min-h-[44px] orb:md:min-h-[36px] orb:pl-8 orb:pr-3 orb:py-1.5 orb:rounded-[10px] orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:outline-none orb:cursor-pointer orb:select-none orb:transition-colors orb:data-[highlighted]:bg-[var(--input)] orb:data-[state=checked]:bg-[var(--accent-soft)] orb:data-[state=checked]:text-[var(--accent-ink)] orb:data-[state=checked]:font-medium orb:data-[disabled]:opacity-50 orb:data-[disabled]:cursor-not-allowed"
                >
                  <SelectPrimitive.ItemIndicator className="orb:absolute orb:left-2.5 orb:flex orb:items-center orb:justify-center orb:text-[var(--accent-ink)]">
                    <Check className="orb:w-4 orb:h-4" strokeWidth={2} aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                  {opt.icon && <span aria-hidden="true" className="orb:shrink-0">{opt.icon}</span>}
                  <span className="orb:min-w-0 orb:break-words"><SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  {opt.description && <span className="orb:block orb:text-xs orb:text-[var(--secondary)]">{opt.description}</span>}</span>
                </SelectPrimitive.Item>
              );
            })}</SelectPrimitive.Group>)}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );

  if (!label && !error) return selectEl;

  return (
    <div className="orb:flex orb:flex-col orb:gap-1.5">
      {label && (
        <label htmlFor={selectId} className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)]">
          {label}
        </label>
      )}
      {selectEl}
      {error && (
        <p id={errorId} role="alert" className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
});
