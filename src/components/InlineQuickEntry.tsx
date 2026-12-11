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
    <div className={cn("space-y-2", className)}>
      <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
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
            "flex-1 min-w-0 h-[var(--input-h)] px-3.5 rounded-[12px] bg-[var(--input)] border text-[14px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none transition-colors",
            error
              ? "border-[var(--danger)]"
              : "border-[var(--border)] focus:border-[var(--accent-ink)]",
          )}
        />
        <Button
          type="submit"
          variant="primary"
          disabled={disabled || submitting || !value.trim()}
          loading={submitting}
          className="min-w-[44px] sm:min-w-[120px] shrink-0"
        >
          {!submitting && <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span className="hidden sm:inline">{submitLabel}</span>
        </Button>
      </form>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={disabled || submitting}
              onClick={() => void runSubmit(preset, "preset")}
              className="px-2.5 py-1 rounded-full bg-[var(--input)] border border-[var(--border)] text-[12px] text-[var(--secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)] disabled:opacity-55 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      )}

      <div className="min-h-[20px] flex items-center" aria-live="polite">
        {error && (
          <p role="alert" className="inline-flex items-center gap-1.5 text-[12px] text-[var(--danger)]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}
