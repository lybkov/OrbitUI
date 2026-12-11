import { Check, Monitor, Moon, Sun } from "lucide-react";
import { cn } from "../lib/cn";
import { InlineLoader } from "./FluidLoader";
import { DEFAULT_ACCENT_COLOR, deriveAccentTokens } from "../theme/accent";
import { ThemeMode, useTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";

interface ThemeOptionMeta {
  id: ThemeMode;
  label: string;
  icon: typeof Sun;
}

const THEME_OPTIONS: ThemeOptionMeta[] = [
  { id: "light", label: "Светлая", icon: Sun },
  { id: "dark", label: "Тёмная", icon: Moon },
  { id: "system", label: "Системная", icon: Monitor },
];

function ThemePreviewThumbnail({
  mode,
  accentHex,
}: {
  mode: ThemeMode;
  accentHex: string;
}) {
  const lightTokens = deriveAccentTokens(accentHex, "light");
  const darkTokens = deriveAccentTokens(accentHex, "dark");

  if (mode === "system") {
    return (
      <div
        className="relative w-[96px] h-[56px] rounded-[8px] overflow-hidden border border-[var(--border)] shrink-0 flex"
        aria-hidden="true"
      >
        <div className="w-1/2 h-full bg-[#e8ebf0] p-1.5 flex flex-col justify-between">
          <div className="h-1.5 w-8 rounded-full bg-[#ffffff] flex items-center justify-end pr-0.5">
            <span
              className="w-1 h-1 rounded-full"
              style={{ backgroundColor: lightTokens.accentSolid }}
            />
          </div>
          <div className="flex gap-1 flex-1 mt-1">
            <div className="w-2.5 rounded-[3px] bg-[#ffffff]/80 flex items-start justify-center pt-0.5">
              <span
                className="w-1.5 h-1.5 rounded-[1px]"
                style={{ backgroundColor: lightTokens.accentSoft }}
              />
            </div>
            <div className="flex-1 rounded-[3px] bg-[#f7f8fb] border border-[#ffffff]" />
          </div>
        </div>
        <div className="w-1/2 h-full bg-[#191a1d] p-1.5 flex flex-col justify-between">
          <div className="h-1.5 w-7 rounded-full bg-[#2d2f33] flex items-center justify-end pr-0.5">
            <span
              className="w-1 h-1 rounded-full"
              style={{ backgroundColor: darkTokens.accentSolid }}
            />
          </div>
          <div className="flex gap-1 flex-1 mt-1">
            <div className="flex-1 rounded-[3px] bg-[#27292d] border border-white/10 p-1 flex items-end">
              <div
                className="w-full h-2.5 rounded-[2px]"
                style={{ backgroundColor: darkTokens.accentSoft }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isDark = mode === "dark";
  const tokens = isDark ? darkTokens : lightTokens;
  return (
    <div
      className={cn(
        "relative w-[96px] h-[56px] rounded-[8px] overflow-hidden border p-1.5 flex flex-col gap-1 shrink-0",
        isDark ? "bg-[#191a1d] border-white/10" : "bg-[#e8ebf0] border-[#d9dde6]",
      )}
      aria-hidden="true"
    >
      <div
        className={cn(
          "h-2 w-full rounded-[3px] flex items-center justify-between px-1",
          isDark ? "bg-[#24262d]" : "bg-white/75",
        )}
      >
        <span
          className={cn("w-3 h-1 rounded-full", isDark ? "bg-[#f2f3f6]/70" : "bg-[#101318]/70")}
        />
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: tokens.accentSolid }}
        />
      </div>
      <div className="flex-1 flex gap-1">
        <div
          className={cn(
            "w-3 rounded-[4px] flex flex-col items-center pt-1",
            isDark ? "bg-[#24262d]" : "bg-white/80",
          )}
        >
          <span
            className="w-2 h-2 rounded-[2px]"
            style={{ backgroundColor: tokens.accentSoft }}
          />
        </div>
        <div className="flex-1 grid grid-cols-2 gap-1">
          <div
            className={cn(
              "rounded-[4px] border",
              isDark ? "bg-[#2d2f33] border-white/8" : "bg-[#f7f8fb] border-white",
            )}
          />
          <div
            className={cn(
              "rounded-[4px] border flex items-end p-0.5",
              isDark ? "bg-[#2d2f33] border-white/8" : "bg-[#f7f8fb] border-white",
            )}
          >
            <div
              className="w-full h-2 rounded-[2px]"
              style={{ backgroundColor: tokens.accentSolid, opacity: 0.7 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export interface ThemeSelectorProps {
  onSelect?: (mode: ThemeMode) => void;
  disabled?: boolean;
}

export function ThemeSelector({ onSelect, disabled = false }: ThemeSelectorProps) {
  const { theme, resolvedTheme, accentColor, setThemeMode, syncStatus } = useTheme();
  const effectiveAccent = accentColor ?? DEFAULT_ACCENT_COLOR;

  function handleChoose(next: ThemeMode) {
    if (disabled) return;
    setThemeMode(next);
    onSelect?.(next);
  }

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Выбор оформления"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const selected = theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => handleChoose(opt.id)}
              className={cn(
                "relative min-h-[44px] rounded-[14px] border p-2 text-left transition-[background-color,border-color] duration-[120ms] ease-[var(--ease)] cursor-pointer flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2",
                selected
                  ? "bg-[var(--accent-soft)] border-[var(--accent-ink)] text-[var(--accent-ink)]"
                  : "bg-[var(--raised)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--input)]",
              )}
            >
              <div className="flex items-center justify-center">
                <ThemePreviewThumbnail mode={opt.id} accentHex={effectiveAccent} />
              </div>
              <div className="flex items-center justify-between gap-2 min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-[13px] leading-[18px] font-medium truncate">
                    {opt.label}
                  </span>
                </div>
                {selected && (
                  <span
                    className="w-5 h-5 rounded-full bg-[var(--accent-solid)] text-[var(--on-accent)] inline-flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[18px] text-[var(--muted)]"
      >
        <span>
          {theme === "system"
            ? `Сейчас: ${resolvedTheme === "dark" ? "тёмная" : "светлая"} · `
            : ""}
          Оформление сохраняется в аккаунте и синхронизируется между устройствами
        </span>
        {syncStatus.pending && (
          <span className="inline-flex items-center gap-1.5 text-[var(--accent-ink)]">
            <InlineLoader size={16} />
            <span>Сохранение...</span>
          </span>
        )}
        {syncStatus.offlinePending && (
          <span className="text-[var(--warning)]">Не синхронизировано</span>
        )}
        {(syncStatus.conflict || syncStatus.phase === "error") && (
          <div className="flex items-center gap-2">
            <span className="text-[var(--danger)]">
              {syncStatus.error ?? "Не удалось сохранить"}
            </span>
            {syncStatus.retry && (
              <Button
                variant="secondary"
                className="min-h-[28px] px-2.5 text-[11px]"
                onClick={syncStatus.retry}
              >
                Повторить
              </Button>
            )}
            {syncStatus.cancel && (
              <Button
                variant="ghost"
                className="min-h-[28px] px-2 text-[11px]"
                onClick={syncStatus.cancel}
              >
                Отменить
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
