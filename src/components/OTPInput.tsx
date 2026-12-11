import { ClipboardEvent, KeyboardEvent, useRef } from "react";
import { cn } from "../lib/cn";

export interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  length?: number;
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

function serializeSlots(slots: string[]): string {
  return slots
    .map((d) => (d && /\d/.test(d) ? d[0] : " "))
    .join("")
    .replace(/\s+$/, "");
}

function isCompleteSlots(slots: string[], length: number): boolean {
  return slots.length === length && slots.every((d) => /^\d$/.test(d));
}

export function OTPInput({
  value,
  onChange,
  onComplete,
  length = 6,
  label,
  error,
  disabled = false,
  className,
}: OTPInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => {
    const ch = value[idx];
    return ch && /\d/.test(ch) ? ch : "";
  });

  const commitSlots = (nextSlots: string[], nextFocusIdx?: number) => {
    const serialized = serializeSlots(nextSlots);
    onChange(serialized);
    if (nextFocusIdx !== undefined) {
      inputsRef.current[Math.max(0, Math.min(length - 1, nextFocusIdx))]?.focus();
    }
    if (isCompleteSlots(nextSlots, length)) {
      onComplete?.(nextSlots.join(""));
    }
  };

  const handleInput = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      commitSlots(next);
      return;
    }

    const next = [...digits];
    const incomingChar = clean[clean.length - 1] ?? "";
    next[index] = incomingChar;
    const targetFocus = index < length - 1 ? index + 1 : index;
    commitSlots(next, targetFocus);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        commitSlots(next);
      } else if (index > 0) {
        next[index - 1] = "";
        commitSlots(next, index - 1);
      }
    } else if (e.key === "Delete") {
      e.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        commitSlots(next);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      inputsRef.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      inputsRef.current[length - 1]?.focus();
    }
  };

  const handlePaste = (index: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    const next = [...digits];
    const startIdx = pasted.length >= length ? 0 : index;
    for (let i = 0; i < pasted.length && startIdx + i < length; i++) {
      next[startIdx + i] = pasted[i] ?? "";
    }
    const focusIdx = Math.min(startIdx + pasted.length, length - 1);
    commitSlots(next, focusIdx);
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <span className="block text-[13px] leading-[18px] font-medium text-[var(--secondary)]">
          {label}
        </span>
      )}
      <div className="flex items-center gap-2">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            value={digit}
            disabled={disabled}
            aria-label={`Цифра ${idx + 1} из ${length}`}
            onChange={(e) => handleInput(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={(e) => handlePaste(idx, e)}
            className={cn(
              "w-11 h-12 rounded-[12px] bg-[var(--input)] border text-center text-[18px] font-semibold text-[var(--text)] tabular-nums outline-none transition-colors",
              error ? "border-[var(--danger)]" : "border-[var(--border)] focus:border-[var(--accent-ink)]",
              disabled && "opacity-55 cursor-not-allowed",
            )}
          />
        ))}
      </div>
      {error && <p className="text-[12px] text-[var(--danger)]">{error}</p>}
    </div>
  );
}
