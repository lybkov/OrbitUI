import { Clock } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { cn } from "../lib/cn";
import { Popover } from "./Popover";

export interface TimePickerProps {
  value: string; // HH:MM (24h)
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
const TIME_24H_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function normalizeTime24h(raw: string, fallback: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 3) return fallback;
  const padded = digits.length === 3 ? `0${digits}` : digits;
  const hh = Math.min(23, Math.max(0, Number(padded.slice(0, 2))));
  const mm = Math.min(59, Math.max(0, Number(padded.slice(2, 4))));
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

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
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleInputChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    const formatted =
      digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
    setDraft(formatted);
    if (TIME_24H_RE.test(formatted)) {
      onChange(formatted);
    }
  };

  const handleBlur = () => {
    if (TIME_24H_RE.test(draft)) {
      onChange(draft);
      return;
    }
    const normalized = normalizeTime24h(draft, value || "00:00");
    setDraft(normalized);
    if (normalized !== value) {
      onChange(normalized);
    }
  };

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
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="00:00"
            value={draft}
            disabled={disabled}
            onChange={(e) => handleInputChange(e.target.value)}
            onBlur={handleBlur}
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
                  onClick={() => {
                    setDraft(preset);
                    onChange(preset);
                  }}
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
