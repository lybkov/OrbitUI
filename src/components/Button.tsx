import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react";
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
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "orb:bg-[var(--button-primary-bg)] orb:text-[var(--button-primary-text)] orb:font-medium orb:hover:brightness-[.98]",
  secondary:
    "orb:bg-[var(--raised)] orb:border orb:border-[var(--border)] orb:text-[var(--button-secondary-text)] orb:font-medium orb:hover:bg-[var(--input)]",
  outline:
    "orb:bg-transparent orb:border orb:border-[var(--border)] orb:text-[var(--button-secondary-text)] orb:font-medium orb:hover:bg-[var(--input)]",
  ghost:
    "orb:bg-transparent orb:text-[var(--secondary)] orb:font-medium orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
  destructive:
    "orb:bg-[var(--danger)] orb:text-[var(--button-danger-text)] orb:font-medium orb:hover:brightness-95",
  danger:
    "orb:bg-[var(--danger)] orb:text-[var(--button-danger-text)] orb:font-medium orb:hover:brightness-95",
  quick:
    "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:font-medium orb:hover:brightness-[.98]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    loading = false,
    disabled,
    className,
    type = "button",
    children,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "orb:min-h-[44px] orb:md:min-h-[var(--button-h)] orb:rounded-[var(--control-radius)] orb:px-4 orb:text-[14px] orb:leading-[20px] orb:inline-flex orb:items-center orb:justify-center orb:gap-2 orb:transition-[background-color,transform,filter,opacity] orb:duration-[120ms] orb:ease-[var(--ease)] orb:cursor-pointer orb:active:scale-[0.98] orb:disabled:opacity-50 orb:disabled:cursor-not-allowed orb:disabled:active:scale-100",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span aria-hidden="true" className="orb:inline-flex orb:shrink-0">
          <InlineLoader size={16} />
        </span>
      )}
      {children}
    </button>
  );
});
