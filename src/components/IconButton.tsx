import { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../lib/cn";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  size?: "sm" | "md" | "lg";
  shape?: "square" | "circle";
  active?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

const SIZE_CLASSES = {
  sm: "w-8 h-8 min-w-[32px] min-h-[32px]",
  md: "w-10 h-10 min-w-[40px] min-h-[40px]",
  lg: "w-11 h-11 min-w-[44px] min-h-[44px]",
};

export function IconButton({
  size = "md",
  shape = "square",
  active = false,
  className,
  type = "button",
  ref,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center transition-[background-color,color,transform] duration-[120ms] ease-[var(--ease)] cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed",
        SIZE_CLASSES[size],
        shape === "circle" ? "rounded-full" : "rounded-[12px]",
        active
          ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
          : "bg-transparent text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)]",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
