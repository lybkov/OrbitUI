import { forwardRef, InputHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    label,
    error,
    hint,
    prefix,
    suffix,
    id,
    ...props
  },
  ref,
) {
  const inputEl = (
    <div
      className={cn(
        "orb:relative orb:flex orb:items-center orb:w-full orb:min-h-[44px] orb:md:min-h-[var(--input-h)] orb:rounded-[var(--control-radius)] orb:border orb:bg-[var(--input)] orb:overflow-hidden orb:transition-colors orb:duration-[120ms]",
        error
          ? "orb:border-[var(--danger)]"
          : "orb:border-[var(--border)] orb:focus-within:border-[var(--accent-ink)]",
        props.disabled && "orb:opacity-55 orb:cursor-not-allowed",
      )}
    >
      {prefix && (
        <span className="orb:pl-3.5 orb:text-[var(--muted)] orb:flex orb:items-center orb:shrink-0">{prefix}</span>
      )}
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error) || undefined}
        className={cn(
          "orb:w-full orb:min-h-[42px] orb:md:min-h-[calc(var(--input-h)-2px)] orb:bg-transparent orb:px-3.5 orb:py-2 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none orb:disabled:cursor-not-allowed",
          Boolean(prefix) && "orb:pl-2",
          Boolean(suffix) && "orb:pr-2",
          className,
        )}
        {...props}
      />
      {suffix && (
        <span className="orb:pr-3 orb:text-[var(--muted)] orb:flex orb:items-center orb:shrink-0">{suffix}</span>
      )}
    </div>
  );

  if (!label && !error && !hint) {
    return inputEl;
  }

  return (
    <div className="orb:flex orb:flex-col orb:gap-1.5">
      {label && (
        <label htmlFor={id} className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)]">
          {label}
        </label>
      )}
      {inputEl}
      {error && (
        <p role="alert" className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--danger)]">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--muted)]">{hint}</p>
      )}
    </div>
  );
});
