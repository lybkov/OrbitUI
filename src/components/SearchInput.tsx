import { Search, X } from "lucide-react";
import { forwardRef, useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { cn } from "../lib/cn";
import { InlineLoader } from "./FluidLoader";

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onDebouncedChange?: (value: string) => void;
  onClear?: () => void;
  debounceMs?: number;
  loading?: boolean;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    value: controlledValue,
    defaultValue = "",
    onChange,
    onDebouncedChange,
    onClear,
    debounceMs = 300,
    loading = false,
    placeholder = "Поиск...",
    disabled = false,
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const [internal, setInternal] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : internal;
  const isFirstRender = useRef(true);
  const lastEmittedRef = useRef(value);
  const debouncedCallbackRef = useRef(onDebouncedChange);
  debouncedCallbackRef.current = onDebouncedChange;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!debouncedCallbackRef.current || value === lastEmittedRef.current) return;
    const timer = window.setTimeout(() => {
      if (value !== lastEmittedRef.current) {
        lastEmittedRef.current = value;
        debouncedCallbackRef.current?.(value);
      }
    }, Math.max(0, debounceMs));
    return () => window.clearTimeout(timer);
  }, [value, debounceMs]);

  const updateValue = (next: string) => {
    if (controlledValue === undefined) {
      setInternal(next);
    }
    onChange?.(next);
  };

  const handleClear = () => {
    updateValue("");
    onClear?.();
  };

  return (
    <div
      className={cn(
        "orb:relative orb:flex orb:items-center orb:w-full orb:min-h-[44px] orb:md:min-h-[var(--input-h)] orb:rounded-[12px] orb:border orb:border-transparent orb:bg-[var(--input)] orb:transition-colors orb:duration-[120ms] focus-within:orb:bg-[var(--surface)] focus-within:orb:border-[var(--accent-ink)]",
        disabled && "orb:opacity-55 orb:cursor-not-allowed",
        className,
      )}
    >
      <span className="orb:pl-3.5 orb:text-[var(--muted)] orb:flex orb:items-center orb:shrink-0 orb:pointer-events-none">
        <Search className="orb:w-4 orb:h-4" aria-hidden="true" />
      </span>
      <input
        {...rest}
        ref={ref}
        type="search"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => updateValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value.length > 0) {
            event.preventDefault();
            handleClear();
          }
          onKeyDown?.(event);
        }}
        className="orb:w-full orb:min-h-[42px] orb:md:min-h-[calc(var(--input-h)-2px)] orb:bg-transparent orb:pl-2.5 orb:pr-2 orb:py-2 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none orb:disabled:cursor-not-allowed"
      />
      {(loading || value.length > 0) && (
        <span className="orb:pr-2.5 orb:flex orb:items-center orb:gap-1 orb:shrink-0">
          {loading && <InlineLoader size={16} />}
          {value.length > 0 && !disabled && (
            <button
              type="button"
              aria-label="Очистить поиск"
              onClick={handleClear}
              className="orb:w-7 orb:h-7 orb:rounded-[8px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--muted)] hover:orb:text-[var(--text)] hover:orb:bg-[var(--surface)] orb:transition-colors orb:cursor-pointer"
            >
              <X className="orb:w-4 orb:h-4" aria-hidden="true" />
            </button>
          )}
        </span>
      )}
    </div>
  );
});
