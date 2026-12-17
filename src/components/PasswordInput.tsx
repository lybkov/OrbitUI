import { AlertTriangle, Check, Circle, Eye, EyeOff } from "lucide-react";
import { forwardRef, useId, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { Input, type InputProps } from "./Input";

export interface PasswordRequirement {
  id?: string;
  label: string;
  met: boolean;
}

export interface PasswordInputProps extends Omit<InputProps, "type" | "suffix"> {
  showStrength?: boolean;
  strengthEvaluator?: (value: string) => 0 | 1 | 2 | 3 | 4;
  requirements?: readonly PasswordRequirement[];
  confirmAgainst?: string;
  mismatchMessage?: string;
}

const STRENGTH_LABELS = ["Очень слабый", "Слабый", "Средний", "Хороший", "Надёжный"] as const;
const STRENGTH_COLORS = [
  "orb:bg-[var(--danger)]",
  "orb:bg-[var(--danger)]",
  "orb:bg-[var(--warning)]",
  "orb:bg-[var(--info)]",
  "orb:bg-[var(--success)]",
] as const;

function defaultStrength(value: string): 0 | 1 | 2 | 3 | 4 {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 14) score += 1;
  return Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  {
    showStrength = false,
    strengthEvaluator = defaultStrength,
    requirements,
    confirmAgainst,
    mismatchMessage = "Пароли не совпадают",
    error,
    value,
    onKeyDown,
    onKeyUp,
    disabled,
    readOnly,
    className,
    id,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const strValue = typeof value === "string" ? value : "";
  const hasMismatch =
    typeof confirmAgainst === "string" && strValue.length > 0 && strValue !== confirmAgainst;
  const effectiveError = error ?? (hasMismatch ? mismatchMessage : undefined);
  const strength = showStrength && strValue.length > 0 ? strengthEvaluator(strValue) : null;

  const updateCaps = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === "function") {
      setCapsLock(event.getModifierState("CapsLock"));
    }
  };

  return (
    <div className="orb:flex orb:flex-col orb:gap-1.5">
      <Input
        {...rest}
        ref={ref}
        id={id ?? autoId}
        type={visible ? "text" : "password"}
        value={value}
        error={effectiveError}
        disabled={disabled}
        readOnly={readOnly}
        className={className}
        onKeyDown={(event) => {
          updateCaps(event);
          onKeyDown?.(event);
        }}
        onKeyUp={(event) => {
          updateCaps(event);
          onKeyUp?.(event);
        }}
        suffix={
          <button
            type="button"
            disabled={disabled}
            aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
            onClick={() => setVisible((prev) => !prev)}
            className="orb:w-7 orb:h-7 orb:rounded-[8px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--muted)] hover:orb:text-[var(--text)] hover:orb:bg-[var(--surface)] orb:transition-colors orb:cursor-pointer disabled:orb:opacity-50"
          >
            {visible ? (
              <EyeOff className="orb:w-4 orb:h-4" aria-hidden="true" />
            ) : (
              <Eye className="orb:w-4 orb:h-4" aria-hidden="true" />
            )}
          </button>
        }
      />

      {capsLock && (
        <div
          role="status"
          className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-xs orb:text-[var(--warning)]"
        >
          <AlertTriangle className="orb:w-3.5 orb:h-3.5 orb:shrink-0" aria-hidden="true" />
          <span>Включён Caps Lock</span>
        </div>
      )}

      {strength !== null && (
        <div className="orb:flex orb:flex-col orb:gap-1">
          <div className="orb:grid orb:grid-cols-4 orb:gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={cn(
                  "orb:h-1 orb:rounded-full orb:transition-colors",
                  strength >= step ? STRENGTH_COLORS[strength] : "orb:bg-[var(--divider)]",
                )}
              />
            ))}
          </div>
          <span className="orb:text-xs orb:text-[var(--secondary)]">
            Надёжность: {STRENGTH_LABELS[strength]}
          </span>
        </div>
      )}

      {requirements && requirements.length > 0 && (
        <ul className="orb:list-none orb:m-0 orb:p-0 orb:flex orb:flex-col orb:gap-1">
          {requirements.map((req, idx) => (
            <li
              key={req.id ?? `${req.label}-${idx}`}
              className={cn(
                "orb:inline-flex orb:items-center orb:gap-1.5 orb:text-xs",
                req.met ? "orb:text-[var(--success)]" : "orb:text-[var(--secondary)]",
              )}
            >
              {req.met ? (
                <Check className="orb:w-3.5 orb:h-3.5 orb:shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="orb:w-3 orb:h-3 orb:shrink-0 orb:opacity-50" aria-hidden="true" />
              )}
              <span>{req.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
