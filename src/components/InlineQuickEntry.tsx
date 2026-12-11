import { AlertCircle, Plus } from "lucide-react";
import { FormEvent, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";

export interface InlineQuickEntryMeta {
  operationId: string;
  source: "manual" | "preset";
}

export interface InlineQuickEntryProps {
  placeholder?: string;
  submitLabel?: string;
  presets?: string[];
  onSubmit: (value: string, meta: InlineQuickEntryMeta) => void | Promise<void>;
  disabled?: boolean;
  className?: string;
}

function createOperationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `op-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function InlineQuickEntry({
  placeholder = "Быстрая запись...",
  submitLabel = "Добавить",
  presets,
  onSubmit,
  disabled = false,
  className,
}: InlineQuickEntryProps) {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const manualOpIdRef = useRef<string>(createOperationId());
  const failedPresetOpsRef = useRef<Map<string, string>>(new Map());

  const runSubmit = async (
    payload: string,
    source: "manual" | "preset",
  ) => {
    if (disabled || submitting) return;
    setSubmitting(true);
    setError(null);

    const operationId =
      source === "manual"
        ? manualOpIdRef.current
        : failedPresetOpsRef.current.get(payload) ?? createOperationId();

    try {
      await onSubmit(payload, { operationId, source });
      if (source === "manual") {
        setValue("");
        manualOpIdRef.current = createOperationId();
      } else {
        failedPresetOpsRef.current.delete(payload);
      }
    } catch (err) {
      if (source === "preset") {
        failedPresetOpsRef.current.set(payload, operationId);
      }
      setError(err instanceof Error && err.message ? err.message : "Не удалось выполнить отправку");
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    void runSubmit(trimmed, "manual");
  };

  return (
    <div className={cn("orb:space-y-2", className)}>
      <form onSubmit={handleManualSubmit} className="orb:flex orb:items-center orb:gap-2">
        <input
          type="text"
          value={value}
          disabled={disabled || submitting}
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            setValue(e.target.value);
            manualOpIdRef.current = createOperationId();
            if (error) setError(null);
          }}
          placeholder={placeholder}
          className={cn(
            "orb:flex-1 orb:min-w-0 orb:h-[var(--input-h)] orb:px-3.5 orb:rounded-[12px] orb:bg-[var(--input)] orb:border orb:text-[14px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none orb:transition-colors",
            error
              ? "orb:border-[var(--danger)]"
              : "orb:border-[var(--border)] orb:focus:border-[var(--accent-ink)]",
          )}
        />
        <Button
          type="submit"
          variant="primary"
          disabled={disabled || submitting || !value.trim()}
          loading={submitting}
          className="orb:min-w-[44px] orb:sm:min-w-[120px] orb:shrink-0"
        >
          {!submitting && <Plus className="orb:w-4 orb:h-4 orb:shrink-0" aria-hidden="true" />}
          <span className="orb:hidden orb:sm:inline">{submitLabel}</span>
        </Button>
      </form>

      {presets && presets.length > 0 && (
        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={disabled || submitting}
              onClick={() => void runSubmit(preset, "preset")}
              className="orb:px-2.5 orb:py-1 orb:rounded-full orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:text-[12px] orb:text-[var(--secondary)] orb:hover:bg-[var(--raised)] orb:hover:text-[var(--text)] orb:disabled:opacity-55 orb:disabled:cursor-not-allowed orb:transition-colors orb:cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      )}

      <div className="orb:min-h-[20px] orb:flex orb:items-center" aria-live="polite">
        {error && (
          <p role="alert" className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-[12px] orb:text-[var(--danger)]">
            <AlertCircle className="orb:w-3.5 orb:h-3.5 orb:shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}
