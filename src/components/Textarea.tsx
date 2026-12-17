import { forwardRef, TextareaHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, label, error, id, ...props },
  ref,
) {
  const el = (
    <textarea
      ref={ref}
      id={id}
      aria-invalid={Boolean(error) || undefined}
      className={cn(
        "orb:w-full orb:min-h-[96px] orb:rounded-[12px] orb:border orb:bg-[var(--input)] orb:px-3.5 orb:py-3 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none orb:resize-y orb:transition-colors orb:duration-[120ms]",
        error
          ? "orb:border-[var(--danger)]"
          : "orb:border-[var(--border)] orb:focus:border-[var(--accent-ink)]",
        props.disabled && "orb:opacity-55 orb:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );

  if (!label && !error) return el;

  return (
    <div className="orb:flex orb:flex-col orb:gap-1.5">
      {label && (
        <label htmlFor={id} className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--text)]">
          {label}
        </label>
      )}
      {el}
      {error && (
        <p role="alert" className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
});
