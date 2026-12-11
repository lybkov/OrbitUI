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
  className,
}: TimePickerProps) {
  const autoId = useId();
  const id = externalId ?? autoId;

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-[13px] leading-[18px] font-medium text-[var(--secondary)]">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "flex-1 h-[var(--input-h)] px-3 rounded-[12px] bg-[var(--input)] border flex items-center gap-2 transition-colors",
            error ? "border-[var(--danger)]" : "border-[var(--border)] focus-within:border-[var(--accent-ink)]",
            disabled && "opacity-55 pointer-events-none",
          )}
        >
          <Clock className="w-4 h-4 text-[var(--muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <input
            id={id}
            type="time"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[var(--text)] tabular-nums outline-none"
          />
        </div>
        {presets.length > 0 && (
          <Popover
            align="end"
            className="p-2 w-[200px]"
            trigger={
              <button
                type="button"
                disabled={disabled}
                className="h-[var(--input-h)] px-3 rounded-[12px] bg-[var(--input)] border border-[var(--border)] text-[12px] font-medium text-[var(--secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)] transition-colors cursor-pointer shrink-0"
              >
                Быстро
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange(preset)}
                  className={cn(
                    "h-8 rounded-[8px] text-[12px] font-medium tabular-nums transition-colors cursor-pointer",
                    value === preset
                      ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                      : "hover:bg-[var(--input)] text-[var(--text)]",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </Popover>
        )}
      </div>
      {error && <p className="text-[12px] text-[var(--danger)]">{error}</p>}
    </div>
  );
}
