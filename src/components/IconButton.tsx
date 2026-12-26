import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  size?: "sm" | "md" | "lg";
  shape?: "square" | "circle";
  active?: boolean;
  children: ReactNode;
}

const SIZE_CLASSES = {
  sm: "orb:w-11 orb:h-11 orb:min-w-[44px] orb:min-h-[44px] orb:md:w-8 orb:md:h-8 orb:md:min-w-[32px] orb:md:min-h-[32px]",
  md: "orb:w-11 orb:h-11 orb:min-w-[44px] orb:min-h-[44px] orb:md:w-10 orb:md:h-10 orb:md:min-w-[40px] orb:md:min-h-[40px]",
  lg: "orb:w-11 orb:h-11 orb:min-w-[44px] orb:min-h-[44px]",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    size = "md",
    shape = "square",
    active = false,
    className,
    type = "button",
    children,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "orb:inline-flex orb:items-center orb:justify-center orb:transition-[background-color,color,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:cursor-pointer orb:active:scale-[0.98] orb:disabled:opacity-50 orb:disabled:cursor-not-allowed",
        SIZE_CLASSES[size],
        shape === "circle" ? "orb:rounded-full" : "orb:rounded-[12px]",
        active
          ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
          : "orb:bg-transparent orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
