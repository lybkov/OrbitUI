import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { cn } from "../lib/cn";

export interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  hint?: string;
  error?: string;
  unit?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function NumberInput({
  value,
  onChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  label,
  hint,
  error,
  unit,
  disabled = false,
  id: externalId,
  className,
}: NumberInputProps) {
  const autoId = useId();
  const id = externalId ?? autoId;

  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  const decrement = () => {
    if (disabled) return;
    onChange(clamp(Number((value - step).toFixed(6))));
  };

  const increment = () => {
    if (disabled) return;
    onChange(clamp(Number((value + step).toFixed(6))));
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-[13px] leading-[18px] font-medium text-[var(--secondary)]">
          {label}
        </label>
      )}
      <div
        className={cn(
          "h-[var(--input-h)] rounded-[12px] bg-[var(--input)] border flex items-center overflow-hidden transition-colors",
          error ? "border-[var(--danger)]" : "border-[var(--border)] focus-within:border-[var(--accent-ink)]",
          disabled && "opacity-55 pointer-events-none",
        )}
      >
        <button
          type="button"
          onClick={decrement}
          disabled={disabled || value <= min}
          aria-label="Уменьшить"
          className="h-full px-3 text-[var(--secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)] disabled:opacity-40 transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0 flex items-center justify-center gap-1 px-2">
          <input
            id={id}
            type="number"
            value={Number.isFinite(value) ? value : ""}
            min={Number.isFinite(min) ? min : undefined}
            max={Number.isFinite(max) ? max : undefined}
            step={step}
            disabled={disabled}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (!Number.isNaN(parsed)) onChange(clamp(parsed));
            }}
            className="w-full bg-transparent text-center text-[14px] font-medium text-[var(--text)] tabular-nums outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {unit && <span className="text-[12px] text-[var(--muted)] shrink-0">{unit}</span>}
        </div>

        <button
          type="button"
          onClick={increment}
          disabled={disabled || value >= max}
          aria-label="Увеличить"
          className="h-full px-3 text-[var(--secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)] disabled:opacity-40 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p className="text-[12px] text-[var(--danger)]">{error}</p>
      ) : hint ? (
        <p className="text-[12px] text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
