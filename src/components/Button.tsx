import { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../lib/cn";
import { InlineLoader } from "./FluidLoader";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "danger"
  | "quick";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] font-medium hover:brightness-95",
  secondary:
    "bg-[var(--raised)] border border-[var(--border)] text-[var(--button-secondary-text)] font-medium hover:bg-[var(--input)]",
  outline:
    "bg-transparent border border-[var(--border)] text-[var(--button-secondary-text)] font-medium hover:bg-[var(--input)]",
  ghost:
    "bg-transparent text-[var(--secondary)] font-medium hover:bg-[var(--input)] hover:text-[var(--text)]",
  destructive:
    "bg-[var(--danger)] text-white dark:text-[var(--bg)] font-medium hover:brightness-95",
  danger:
    "bg-[var(--danger)] text-white dark:text-[var(--bg)] font-medium hover:brightness-95",
  quick:
    "bg-[var(--accent-soft)] text-[var(--accent-ink)] font-medium hover:brightness-95",
};

export function Button({
  variant = "secondary",
  loading = false,
  disabled,
  className,
  type = "button",
  ref,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "min-h-[44px] md:min-h-[var(--button-h)] rounded-[12px] px-4 text-[14px] leading-[20px] inline-flex items-center justify-center gap-2 transition-[background-color,transform,filter,opacity] duration-[120ms] ease-[var(--ease)] cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          <InlineLoader size={16} />
        </span>
      )}
      {children}
    </button>
  );
}
