import { cn } from "../lib/cn";
import { FluidLoaderSize } from "./FluidLoader";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

const SIZE_MAP: Record<SpinnerSize, FluidLoaderSize> = {
  sm: 16,
  md: 24,
  lg: 32,
};

export function Spinner({ size = "md", label, className }: SpinnerProps) {
  const px = SIZE_MAP[size];
  return (
    <span
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("inline-flex items-center gap-2 text-[var(--secondary)]", className)}
    >
      <span
        aria-hidden="true"
        className="orbit-fluid-shape"
        style={{ width: px, height: px }}
      />
      {label ? (
        <span className="text-[13px] leading-[18px] font-medium">{label}</span>
      ) : (
        <span className="sr-only">Загрузка...</span>
      )}
    </span>
  );
}
