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
    <div className={cn("orb:space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="orb:block orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)]">
          {label}
        </label>
      )}
      <div
        className={cn(
          "orb:h-[var(--input-h)] orb:rounded-[12px] orb:bg-[var(--input)] orb:border orb:flex orb:items-center orb:overflow-hidden orb:transition-colors",
          error ? "orb:border-[var(--danger)]" : "orb:border-[var(--border)] orb:focus-within:border-[var(--accent-ink)]",
          disabled && "orb:opacity-55 orb:pointer-events-none",
        )}
      >
        <button
          type="button"
          onClick={decrement}
          disabled={disabled || value <= min}
          aria-label="Уменьшить"
          className="orb:h-full orb:px-3 orb:text-[var(--secondary)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:disabled:opacity-40 orb:transition-colors orb:cursor-pointer"
        >
          <Minus className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="orb:flex-1 orb:min-w-0 orb:flex orb:items-center orb:justify-center orb:gap-1 orb:px-2">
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
            className="orb:w-full orb:bg-transparent orb:text-center orb:text-[14px] orb:font-medium orb:text-[var(--text)] tabular-nums orb:outline-none orb:[appearance:textfield] orb:[&::-webkit-outer-spin-button]:appearance-none orb:[&::-webkit-inner-spin-button]:appearance-none"
          />
          {unit && <span className="orb:text-[12px] orb:text-[var(--muted)] orb:shrink-0">{unit}</span>}
        </div>

        <button
          type="button"
          onClick={increment}
          disabled={disabled || value >= max}
          aria-label="Увеличить"
          className="orb:h-full orb:px-3 orb:text-[var(--secondary)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:disabled:opacity-40 orb:transition-colors orb:cursor-pointer"
        >
          <Plus className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p className="orb:text-[12px] orb:text-[var(--danger)]">{error}</p>
      ) : hint ? (
        <p className="orb:text-[12px] orb:text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
