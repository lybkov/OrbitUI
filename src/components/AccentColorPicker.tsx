import { Check, Layers, Pipette, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../lib/cn";
import { InlineLoader } from "./FluidLoader";
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT_COLOR,
  normalizeHexColor,
  pickContrastingText,
} from "../theme/accent";
import { useTheme } from "../theme/ThemeProvider";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { IconTile } from "./IconTile";
import { Input } from "./Input";
import { Popover } from "./Popover";
import { Switch } from "./Switch";

export interface AccentColorPickerProps {
  disabled?: boolean;
}

export function AccentColorPicker({ disabled = false }: AccentColorPickerProps) {
  const { accentColor, setAccentColor, syncStatus } = useTheme();
  const isDefault = accentColor === null;
  const effectiveHex = accentColor ?? DEFAULT_ACCENT_COLOR;

  const [customOpen, setCustomOpen] = useState(false);
  const [draftHex, setDraftHex] = useState(effectiveHex);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [previewChecked, setPreviewChecked] = useState(true);

  useEffect(() => {
    setDraftHex(effectiveHex);
    setDraftError(null);
  }, [effectiveHex, customOpen]);

  const handleDraftInput = (raw: string) => {
    setDraftHex(raw);
    const normalized = normalizeHexColor(raw);
    if (!normalized) {
      setDraftError("Введите HEX в формате #RRGGBB");
    } else {
      setDraftError(null);
    }
  };

  const applyCustomDraft = () => {
    const normalized = normalizeHexColor(draftHex);
    if (!normalized) {
      setDraftError("Введите HEX в формате #RRGGBB");
      return;
    }
    setAccentColor(normalized);
    setCustomOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[15px] leading-[22px] font-semibold text-[var(--text)]">
            Акцентный цвет
          </h3>
          <p className="text-[13px] leading-[18px] text-[var(--secondary)]">
            Персонализация активных элементов, графиков и фокуса
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] font-mono tabular-nums text-[var(--muted)]">
            {isDefault ? `По умолчанию (${DEFAULT_ACCENT_COLOR})` : effectiveHex}
          </span>
          {!isDefault && (
            <Button
              variant="ghost"
              disabled={disabled}
              className="min-h-[34px] px-2.5 text-[12px]"
              onClick={() => setAccentColor(null)}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Сбросить</span>
            </Button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Выбор акцентного цвета"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          aria-pressed={isDefault}
          disabled={disabled}
          onClick={() => setAccentColor(null)}
          className={cn(
            "min-h-[44px] px-3 rounded-full border inline-flex items-center gap-2 text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-50",
            isDefault
              ? "bg-[var(--accent-soft)] border-[var(--accent-ink)] text-[var(--accent-ink)]"
              : "bg-[var(--raised)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--input)]",
          )}
        >
          <span
            className="w-4 h-4 rounded-full border border-black/10 shrink-0"
            style={{ backgroundColor: DEFAULT_ACCENT_COLOR }}
            aria-hidden="true"
          />
          <span>По умолчанию</span>
          {isDefault && <Check className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />}
        </button>

        {ACCENT_PRESETS.map((preset) => {
          const selected = !isDefault && accentColor === preset.hex;
          const checkColor = pickContrastingText(preset.hex);
          return (
            <button
              key={preset.id}
              type="button"
              aria-label={preset.label}
              aria-pressed={selected}
              disabled={disabled}
              title={preset.label}
              onClick={() => setAccentColor(preset.hex)}
              className="w-[44px] h-[44px] rounded-full inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <span
                style={{ backgroundColor: preset.hex }}
                className={cn(
                  "w-8 h-8 rounded-full inline-flex items-center justify-center transition-transform duration-[120ms]",
                  selected
                    ? "ring-2 ring-offset-2 ring-offset-[var(--raised)] ring-[var(--text)] scale-105"
                    : "ring-1 ring-black/15 dark:ring-white/20 hover:scale-105",
                )}
              >
                {selected && (
                  <Check
                    className="w-4 h-4"
                    style={{ color: checkColor }}
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
          );
        })}

        <Popover
          open={customOpen}
          onOpenChange={setCustomOpen}
          align="start"
          className="w-[min(320px,calc(100vw-24px))]"
          trigger={
            <Button
              variant="secondary"
              disabled={disabled}
              className="min-h-[44px] px-3.5 rounded-full text-[13px]"
            >
              <Pipette className="w-4 h-4" aria-hidden="true" />
              <span>Свой цвет</span>
            </Button>
          }
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-[var(--text)]">
                Произвольный цвет
              </span>
              <span
                className="w-6 h-6 rounded-full border border-[var(--border)]"
                style={{ backgroundColor: normalizeHexColor(draftHex) ?? effectiveHex }}
                aria-hidden="true"
              />
            </div>

            <div className="flex items-start gap-2.5">
              <input
                type="color"
                aria-label="Палитра акцентного цвета"
                value={normalizeHexColor(draftHex) ?? effectiveHex}
                onChange={(e) => handleDraftInput(e.target.value)}
                className="w-11 h-11 rounded-[10px] border border-[var(--border)] bg-[var(--input)] p-0.5 cursor-pointer shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Input
                  aria-label="Свой HEX-цвет"
                  value={draftHex}
                  onChange={(e) => handleDraftInput(e.target.value)}
                  placeholder="#1677FF"
                  maxLength={7}
                  error={draftError ?? undefined}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                variant="ghost"
                className="min-h-[36px] px-3 text-[13px]"
                onClick={() => setCustomOpen(false)}
              >
                Отмена
              </Button>
              <Button
                variant="primary"
                disabled={Boolean(draftError)}
                className="min-h-[36px] px-3 text-[13px]"
                onClick={applyCustomDraft}
              >
                Применить
              </Button>
            </div>
          </div>
        </Popover>
      </div>

      {/* Live Preview */}
      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--input)] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconTile icon={Layers} size="md" tone="accent" />
          <div className="flex items-center gap-3">
            <div className="checkbox-field">
              <Checkbox
                aria-label="Предпросмотр чекбокса"
                checked={previewChecked}
                onCheckedChange={setPreviewChecked}
              />
            </div>
            <Switch
              aria-label="Предпросмотр переключателя"
              checked={previewChecked}
              onCheckedChange={setPreviewChecked}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">Активный</Badge>
          <Button variant="quick" className="min-h-[34px] px-3 text-[13px]">
            Быстрое
          </Button>
          <Button variant="primary" className="min-h-[34px] px-3 text-[13px]">
            Основное
          </Button>
        </div>
      </div>

      {syncStatus.pending && (
        <p className="inline-flex items-center gap-1.5 text-[12px] text-[var(--accent-ink)]">
          <InlineLoader size={16} />
          <span>Сохранение...</span>
        </p>
      )}
    </div>
  );
}
