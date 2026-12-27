import { Check, Pipette } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { normalizeHexColor, pickContrastingText } from "../theme/accent";
import { ICON_COLOR_PALETTES } from "./iconCatalog";
import { Input } from "./Input";
import { Popover } from "./Popover";

export const DEFAULT_COLOR_SWATCHES: readonly string[] = Object.freeze([
  ...ICON_COLOR_PALETTES.map((p) => p.primary),
  ...ICON_COLOR_PALETTES.map((p) => p.secondary),
  "#FFFFFF",
  "#F8FAFC",
  "#0F172A",
  "#020617",
]);

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = (normalizeHexColor(hex) ?? "#0EA5B7").slice(1);
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

function hsvToHex(h: number, s: number, v: number): string {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const vn = Math.max(0, Math.min(100, v)) / 100;
  const c = vn * sn;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const m = vn - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 1) [r, g, b] = [c, x, 0];
  else if (hh < 2) [r, g, b] = [x, c, 0];
  else if (hh < 3) [r, g, b] = [0, c, x];
  else if (hh < 4) [r, g, b] = [0, x, c];
  else if (hh < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  "aria-label"?: string;
  disabled?: boolean;
  swatches?: readonly string[];
  align?: "start" | "center" | "end";
  id?: string;
  showArrow?: boolean;
  className?: string;
}

export function ColorPicker({
  value,
  onChange,
  label,
  "aria-label": ariaLabel,
  disabled = false,
  swatches = DEFAULT_COLOR_SWATCHES,
  align = "start",
  showArrow = true,
  id,
  className,
}: ColorPickerProps) {
  const generatedId = useId();
  const fieldId = id ?? `${generatedId}-hex`;
  const resolvedLabel = ariaLabel ?? label ?? "Выбор цвета";
  const normalizedValue = normalizeHexColor(value) ?? "#0EA5B7";

  const [open, setOpen] = useState(false);
  const [text, setText] = useState(normalizedValue);
  const [prevValue, setPrevValue] = useState(value);
  const [hsv, setHsv] = useState(() => hexToHsv(normalizedValue));
  const areaRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  if (value !== prevValue) {
    setPrevValue(value);
    const next = normalizeHexColor(value) ?? value.toUpperCase();
    setText(next);
    setHsv(hexToHsv(next));
  }

  const commit = (hex: string, nextHsv?: { h: number; s: number; v: number }) => {
    const valid = normalizeHexColor(hex);
    if (!valid) return;
    setText(valid);
    setHsv(nextHsv ?? hexToHsv(valid));
    onChange(valid);
  };

  const updateFromPointer = (clientX: number, clientY: number) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const s = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const v = Math.max(0, Math.min(100, Math.round((1 - (clientY - rect.top) / rect.height) * 100)));
    const nextHsv = { h: hsv.h, s, v };
    commit(hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v), nextHsv);
  };

  const handleHexInput = (raw: string) => {
    const cleaned = raw.toUpperCase();
    setText(cleaned);
    const valid = normalizeHexColor(cleaned);
    if (valid) {
      setHsv(hexToHsv(valid));
      onChange(valid);
    }
  };

  const hueColor = hsvToHex(hsv.h, 100, 100);

  return (
    <div className={cn("orb:flex orb:flex-col orb:gap-1.5 orb:min-w-0", className)}>
      {label ? (
        <label htmlFor={fieldId} className="orb:text-xs orb:font-medium orb:text-[var(--secondary)]">
          {label}
        </label>
      ) : null}
      <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
        <Popover
          open={disabled ? false : open}
          onOpenChange={(next) => !disabled && setOpen(next)}
          align={align}
          showArrow={showArrow}
          className="orb:w-[min(280px,calc(100vw-24px))]"
          trigger={
            <button
              type="button"
              disabled={disabled}
              aria-label={`${resolvedLabel} палитра`}
              aria-expanded={open}
              className="orb:w-9 orb:h-9 orb:rounded-[10px] orb:border orb:border-[var(--border)] orb:p-1 orb:bg-[var(--input)] orb:data-[state=open]:bg-[var(--accent-soft)] orb:data-[state=open]:border-[var(--accent-ink)] orb:inline-flex orb:items-center orb:justify-center orb:shrink-0 orb:cursor-pointer orb:transition-[transform,background-color,border-color] orb:hover:scale-[1.03] orb:disabled:opacity-50 orb:disabled:cursor-not-allowed"
            >
              <span
                className="orb:w-full orb:h-full orb:rounded-[6px] orb:border orb:border-black/10 orb:dark:border-white/15 orb:block"
                style={{ backgroundColor: normalizedValue }}
              />
            </button>
          }
        >
          <div className="orb:space-y-3" data-testid="orbit-color-picker-popover">
            <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
              <span className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-xs orb:font-semibold orb:text-[var(--text)]">
                <Pipette className="orb:w-3.5 orb:h-3.5 orb:text-[var(--secondary)]" aria-hidden="true" />
                {label ?? "Выбор цвета"}
              </span>
              <span className="orb:text-xs orb:font-mono orb:text-[var(--muted)]">{normalizedValue}</span>
            </div>

            <div
              ref={areaRef}
              role="application"
              aria-label={`${resolvedLabel} область оттенка`}
              tabIndex={0}
              onPointerDown={(e) => {
                draggingRef.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                updateFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) updateFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 10 : 2;
                let { s, v } = hsv;
                if (e.key === "ArrowRight") s = Math.min(100, s + step);
                else if (e.key === "ArrowLeft") s = Math.max(0, s - step);
                else if (e.key === "ArrowUp") v = Math.min(100, v + step);
                else if (e.key === "ArrowDown") v = Math.max(0, v - step);
                else return;
                e.preventDefault();
                const nextHsv = { h: hsv.h, s, v };
                commit(hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v), nextHsv);
              }}
              style={{
                backgroundColor: hueColor,
                backgroundImage:
                  "linear-gradient(to top, #000000, transparent), linear-gradient(to right, #FFFFFF, transparent)",
              }}
              className="orb:relative orb:h-36 orb:w-full orb:rounded-[12px] orb:border orb:border-[var(--border)] orb:cursor-crosshair orb:select-none orb:touch-none"
            >
              <span
                aria-hidden="true"
                style={{
                  left: `${hsv.s}%`,
                  top: `${100 - hsv.v}%`,
                  backgroundColor: normalizedValue,
                }}
                className="orb:absolute orb:w-4 orb:h-4 orb:-translate-x-1/2 orb:-translate-y-1/2 orb:rounded-full orb:border-2 orb:border-white orb:shadow-md orb:pointer-events-none"
              />
            </div>

            <div className="orb:space-y-1">
              <div className="orb:flex orb:items-center orb:justify-between">
                <label htmlFor={`${fieldId}-hue`} className="orb:text-[11px] orb:font-medium orb:text-[var(--secondary)]">
                  Тон
                </label>
                <span className="orb:text-[11px] orb:font-mono orb:text-[var(--muted)]">{hsv.h}°</span>
              </div>
              <input
                id={`${fieldId}-hue`}
                type="range"
                aria-label={`${resolvedLabel} тон`}
                min={0}
                max={359}
                value={hsv.h}
                onChange={(e) => {
                  const nextHsv = { ...hsv, h: Number(e.target.value) };
                  commit(hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v), nextHsv);
                }}
                style={{
                  background:
                    "linear-gradient(to right, #FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000)",
                }}
                className="orb:w-full orb:h-2.5 orb:rounded-full orb:appearance-none orb:cursor-pointer"
              />
            </div>

            {swatches.length > 0 ? (
              <div className="orb:grid orb:grid-cols-10 orb:gap-1.5" role="group" aria-label="Быстрые цвета">
                {swatches.map((hex) => {
                  const norm = normalizeHexColor(hex);
                  if (!norm) return null;
                  const active = norm === normalizedValue;
                  return (
                    <button
                      key={norm}
                      type="button"
                      aria-label={`Выбрать цвет ${norm}`}
                      aria-pressed={active}
                      onClick={() => commit(norm)}
                      style={{ backgroundColor: norm }}
                      className={cn(
                        "orb:w-5 orb:h-5 orb:rounded-full orb:border orb:border-black/15 orb:dark:border-white/20 orb:inline-flex orb:items-center orb:justify-center orb:cursor-pointer orb:transition-transform orb:hover:scale-110",
                        active && "orb:ring-2 orb:ring-offset-1 orb:ring-offset-[var(--raised)] orb:ring-[var(--text)]",
                      )}
                    >
                      {active ? (
                        <Check className="orb:w-3 orb:h-3" style={{ color: pickContrastingText(norm) }} strokeWidth={2.5} aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="orb:flex orb:items-center orb:gap-2">
              <span
                aria-hidden="true"
                className="orb:w-8 orb:h-8 orb:rounded-[8px] orb:border orb:border-[var(--border)] orb:shrink-0"
                style={{ backgroundColor: normalizedValue }}
              />
              <Input
                aria-label={`${resolvedLabel} HEX в палитре`}
                value={text}
                maxLength={7}
                placeholder="#0EA5B7"
                onChange={(e) => handleHexInput(e.target.value)}
                onBlur={() => setText(normalizedValue)}
                className="orb:font-mono orb:text-xs"
              />
            </div>
          </div>
        </Popover>

        <Input
          id={fieldId}
          aria-label={resolvedLabel}
          value={text}
          maxLength={7}
          disabled={disabled}
          placeholder="#0EA5B7"
          onChange={(e) => handleHexInput(e.target.value)}
          onBlur={() => setText(normalizedValue)}
          className="orb:font-mono orb:text-xs orb:min-w-[92px]"
        />
      </div>
    </div>
  );
}
