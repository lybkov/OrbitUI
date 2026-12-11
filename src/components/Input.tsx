import { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../lib/cn";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  className,
  label,
  error,
  hint,
  prefix,
  suffix,
  id,
  ref,
  ...props
}: InputProps) {
  const inputEl = (
    <div
      className={cn(
        "relative flex items-center w-full min-h-[44px] md:min-h-[var(--input-h)] rounded-[12px] border bg-[var(--input)] transition-colors duration-[120ms]",
        error
          ? "border-[var(--danger)]"
          : "border-[var(--border)] focus-within:border-[var(--accent-ink)]",
        props.disabled && "opacity-55 cursor-not-allowed",
      )}
    >
      {prefix && (
        <span className="pl-3.5 text-[var(--muted)] flex items-center shrink-0">{prefix}</span>
      )}
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error) || undefined}
        className={cn(
          "w-full min-h-[42px] md:min-h-[calc(var(--input-h)-2px)] bg-transparent px-3.5 py-2 text-[14px] leading-[20px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none disabled:cursor-not-allowed",
          Boolean(prefix) && "pl-2",
          Boolean(suffix) && "pr-2",
          className,
        )}
        {...props}
      />
      {suffix && (
        <span className="pr-3 text-[var(--muted)] flex items-center shrink-0">{suffix}</span>
      )}
    </div>
  );

  if (!label && !error && !hint) {
    return inputEl;
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[14px] leading-[20px] font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      {inputEl}
      {error && (
        <p role="alert" className="text-[12px] leading-[18px] text-[var(--danger)]">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="text-[12px] leading-[18px] text-[var(--muted)]">{hint}</p>
      )}
    </div>
  );
}
