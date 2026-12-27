import { Clock } from "lucide-react";
import { useId } from "react";
import { cn } from "../lib/cn";
import { Popover } from "./Popover";

export interface TimePickerProps {
  value: string; // HH:MM
  onChange: (value: string) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  presets?: string[];
  id?: string;
  showArrow?: boolean;
  className?: string;
}

const DEFAULT_PRESETS = ["09:00", "10:00", "12:00", "14:00", "18:00", "20:00"];

export function TimePicker({
  value,
  onChange,
  label,
  error,
  disabled = false,
  presets = DEFAULT_PRESETS,
  id: externalId,
  showArrow = true,
  className,
}: TimePickerProps) {
  const autoId = useId();
  const id = externalId ?? autoId;

  return (
    <div className={cn("orb:space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="orb:block orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)]">
          {label}
        </label>
      )}
      <div className="orb:flex orb:items-center orb:gap-2">
        <div
          className={cn(
            "orb:flex-1 orb:h-[var(--input-h)] orb:px-3 orb:rounded-[12px] orb:bg-[var(--input)] orb:border orb:flex orb:items-center orb:gap-2 orb:transition-colors",
            error ? "orb:border-[var(--danger)]" : "orb:border-[var(--border)] orb:focus-within:border-[var(--accent-ink)]",
            disabled && "orb:opacity-55 orb:pointer-events-none",
          )}
        >
          <Clock className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <input
            id={id}
            type="time"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            className="orb:flex-1 orb:min-w-0 orb:bg-transparent orb:text-[14px] orb:text-[var(--text)] tabular-nums orb:outline-none"
          />
        </div>
        {presets.length > 0 && (
          <Popover
            align="end"
            showArrow={showArrow}
            className="orb:p-2 orb:w-[200px]"
            trigger={
              <button
                type="button"
                disabled={disabled}
                className="orb:h-[var(--input-h)] orb:px-3 orb:rounded-[12px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:text-[12px] orb:font-medium orb:text-[var(--secondary)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:data-[state=open]:bg-[var(--accent-soft)] orb:data-[state=open]:text-[var(--accent-ink)] orb:data-[state=open]:border-[var(--accent-ink)] orb:transition-colors orb:cursor-pointer orb:shrink-0"
              >
                Быстро
              </button>
            }
          >
            <div className="orb:grid orb:grid-cols-2 orb:gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange(preset)}
                  className={cn(
                    "orb:h-8 orb:rounded-[8px] orb:text-[12px] orb:font-medium tabular-nums orb:transition-colors orb:cursor-pointer",
                    value === preset
                      ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                      : "orb:hover:bg-[var(--input)] orb:text-[var(--text)]",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </Popover>
        )}
      </div>
      {error && <p className="orb:text-[12px] orb:text-[var(--danger)]">{error}</p>}
    </div>
  );
}
