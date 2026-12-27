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
  onSelect?: (color: string | null) => void;
  showArrow?: boolean;
}

export function AccentColorPicker({
  disabled = false,
  onSelect,
  showArrow = true,
}: AccentColorPickerProps) {
  const {
    accentColor,
    setAccentColor: applyAccentColor,
    syncStatus,
  } = useTheme();
  const setAccentColor = (color: string | null) => {
    applyAccentColor(color);
    onSelect?.(color);
  };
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
    <div className="orb:space-y-4">
      <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
        <div>
          <h3 className="orb:text-[15px] orb:leading-[22px] orb:font-semibold orb:text-[var(--text)]">
            Акцентный цвет
          </h3>
          <p className="orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)]">
            Персонализация активных элементов, графиков и фокуса
          </p>
        </div>

        <div className="orb:flex orb:items-center orb:gap-2">
          <span className="orb:text-[12px] orb:font-mono tabular-nums orb:text-[var(--muted)]">
            {isDefault
              ? `По умолчанию (${DEFAULT_ACCENT_COLOR})`
              : effectiveHex}
          </span>
          {!isDefault && (
            <Button
              variant="ghost"
              disabled={disabled}
              className="orb:min-h-[34px] orb:px-2.5 orb:text-[12px]"
              onClick={() => setAccentColor(null)}
            >
              <RotateCcw className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              <span>Сбросить</span>
            </Button>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Выбор акцентного цвета"
        className="orb:flex orb:flex-wrap orb:items-center orb:gap-2"
      >
        <button
          type="button"
          aria-pressed={isDefault}
          disabled={disabled}
          onClick={() => setAccentColor(null)}
          className={cn(
            "orb:min-h-[44px] orb:px-3 orb:rounded-full orb:border orb:inline-flex orb:items-center orb:gap-2 orb:text-[13px] orb:font-medium orb:transition-colors orb:cursor-pointer orb:disabled:opacity-50",
            isDefault
              ? "orb:bg-[var(--accent-soft)] orb:border-[var(--accent-ink)] orb:text-[var(--accent-ink)]"
              : "orb:bg-[var(--raised)] orb:border-[var(--border)] orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
          )}
        >
          <span
            className="orb:w-4 orb:h-4 orb:rounded-full orb:border orb:border-black/10 orb:shrink-0"
            style={{ backgroundColor: DEFAULT_ACCENT_COLOR }}
            aria-hidden="true"
          />
          <span>По умолчанию</span>
          {isDefault && (
            <Check
              className="orb:w-3.5 orb:h-3.5"
              strokeWidth={2.25}
              aria-hidden="true"
            />
          )}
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
              className="orb:w-[44px] orb:h-[44px] orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:cursor-pointer orb:disabled:opacity-50"
            >
              <span
                style={{ backgroundColor: preset.hex }}
                className={cn(
                  "orb:w-8 orb:h-8 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:transition-transform orb:duration-[120ms]",
                  selected
                    ? "orb:ring-2 orb:ring-offset-2 orb:ring-offset-[var(--raised)] orb:ring-[var(--text)] orb:scale-105"
                    : "orb:ring-1 orb:ring-black/15 orb:dark:ring-white/20 orb:hover:scale-105",
                )}
              >
                {selected && (
                  <Check
                    className="orb:w-4 orb:h-4"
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
          showArrow={showArrow}
          className="orb:w-[min(320px,calc(100vw-24px))]"
          trigger={
            <Button
              variant="secondary"
              disabled={disabled}
              className="orb:min-h-[44px] orb:px-3.5 orb:rounded-full orb:text-[13px]"
            >
              <Pipette className="orb:w-4 orb:h-4" aria-hidden="true" />
              <span>Свой цвет</span>
            </Button>
          }
        >
          <div className="orb:space-y-3">
            <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
              <span className="orb:text-[14px] orb:font-semibold orb:text-[var(--text)]">
                Произвольный цвет
              </span>
              <span
                className="orb:w-6 orb:h-6 orb:rounded-full orb:border orb:border-[var(--border)]"
                style={{
                  backgroundColor: normalizeHexColor(draftHex) ?? effectiveHex,
                }}
                aria-hidden="true"
              />
            </div>

            <div className="orb:flex orb:items-start orb:gap-2.5">
              <input
                type="color"
                aria-label="Палитра акцентного цвета"
                value={normalizeHexColor(draftHex) ?? effectiveHex}
                onChange={(e) => handleDraftInput(e.target.value)}
                className="orb:w-11 orb:h-11 orb:rounded-[10px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:p-0.5 orb:cursor-pointer orb:shrink-0"
              />
              <div className="orb:flex-1 orb:min-w-0">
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

            <div className="orb:flex orb:justify-end orb:gap-2 orb:pt-1">
              <Button
                variant="ghost"
                className="orb:min-h-[36px] orb:px-3 orb:text-[13px]"
                onClick={() => setCustomOpen(false)}
              >
                Отмена
              </Button>
              <Button
                variant="primary"
                disabled={Boolean(draftError)}
                className="orb:min-h-[36px] orb:px-3 orb:text-[13px]"
                onClick={applyCustomDraft}
              >
                Применить
              </Button>
            </div>
          </div>
        </Popover>
      </div>

      {/* Live Preview */}
      <div className="orb:rounded-[14px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:p-3.5 orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-3">
        <div className="orb:flex orb:items-center orb:gap-3">
          <IconTile icon={Layers} size="md" tone="accent" />
          <div className="orb:flex orb:items-center orb:gap-3">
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

        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2">
          <Badge tone="accent">Активный</Badge>
          <Button
            variant="quick"
            className="orb:min-h-[34px] orb:px-3 orb:text-[13px]"
          >
            Быстрое
          </Button>
          <Button
            variant="primary"
            className="orb:min-h-[34px] orb:px-3 orb:text-[13px]"
          >
            Основное
          </Button>
        </div>
      </div>

      {syncStatus.pending && (
        <p className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-[12px] orb:text-[var(--accent-ink)]">
          <InlineLoader size={16} />
          <span>Сохранение...</span>
        </p>
      )}
    </div>
  );
}
