import { Ref, TextareaHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ className, label, error, id, ref, ...props }: TextareaProps) {
  const el = (
    <textarea
      ref={ref}
      id={id}
      aria-invalid={Boolean(error) || undefined}
      className={cn(
        "w-full min-h-[96px] rounded-[12px] border bg-[var(--input)] px-3.5 py-3 text-[14px] leading-[20px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none resize-y transition-colors duration-[120ms]",
        error
          ? "border-[var(--danger)]"
          : "border-[var(--border)] focus:border-[var(--accent-ink)]",
        props.disabled && "opacity-55 cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );

  if (!label && !error) return el;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[14px] leading-[20px] font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      {el}
      {error && (
        <p role="alert" className="text-[12px] leading-[18px] text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
