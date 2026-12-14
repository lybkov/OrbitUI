import { Check, Monitor, Moon, Sun } from "lucide-react";
import { cn } from "../lib/cn";
import { InlineLoader } from "./FluidLoader";
import { DEFAULT_ACCENT_COLOR, deriveAccentTokens } from "../theme/accent";
import { ThemeMode, useTheme } from "../theme/ThemeProvider";
import { Select, type SelectVariant } from "./Select";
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
        className="orb:relative orb:w-[96px] orb:h-[56px] orb:rounded-[8px] orb:overflow-hidden orb:border orb:border-[var(--border)] orb:shrink-0 orb:flex"
        aria-hidden="true"
      >
        <div className="orb:w-1/2 orb:h-full orb:bg-[#e8ebf0] orb:p-1.5 orb:flex orb:flex-col orb:justify-between">
          <div className="orb:h-1.5 orb:w-8 orb:rounded-full orb:bg-[#ffffff] orb:flex orb:items-center orb:justify-end orb:pr-0.5">
            <span
              className="orb:w-1 orb:h-1 orb:rounded-full"
              style={{ backgroundColor: lightTokens.accentSolid }}
            />
          </div>
          <div className="orb:flex orb:gap-1 orb:flex-1 orb:mt-1">
            <div className="orb:w-2.5 orb:rounded-[3px] orb:bg-[#ffffff]/80 orb:flex orb:items-start orb:justify-center orb:pt-0.5">
              <span
                className="orb:w-1.5 orb:h-1.5 orb:rounded-[1px]"
                style={{ backgroundColor: lightTokens.accentSoft }}
              />
            </div>
            <div className="orb:flex-1 orb:rounded-[3px] orb:bg-[#f7f8fb] orb:border orb:border-[#ffffff]" />
          </div>
        </div>
        <div className="orb:w-1/2 orb:h-full orb:bg-[#191a1d] orb:p-1.5 orb:flex orb:flex-col orb:justify-between">
          <div className="orb:h-1.5 orb:w-7 orb:rounded-full orb:bg-[#2d2f33] orb:flex orb:items-center orb:justify-end orb:pr-0.5">
            <span
              className="orb:w-1 orb:h-1 orb:rounded-full"
              style={{ backgroundColor: darkTokens.accentSolid }}
            />
          </div>
          <div className="orb:flex orb:gap-1 orb:flex-1 orb:mt-1">
            <div className="orb:flex-1 orb:rounded-[3px] orb:bg-[#27292d] orb:border orb:border-white/10 orb:p-1 orb:flex orb:items-end">
              <div
                className="orb:w-full orb:h-2.5 orb:rounded-[2px]"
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
        "orb:relative orb:w-[96px] orb:h-[56px] orb:rounded-[8px] orb:overflow-hidden orb:border orb:p-1.5 orb:flex orb:flex-col orb:gap-1 orb:shrink-0",
        isDark ? "orb:bg-[#191a1d] orb:border-white/10" : "orb:bg-[#e8ebf0] orb:border-[#d9dde6]",
      )}
      aria-hidden="true"
    >
      <div
        className={cn(
          "orb:h-2 orb:w-full orb:rounded-[3px] orb:flex orb:items-center orb:justify-between orb:px-1",
          isDark ? "orb:bg-[#24262d]" : "orb:bg-white/75",
        )}
      >
        <span
          className={cn("orb:w-3 orb:h-1 orb:rounded-full", isDark ? "orb:bg-[#f2f3f6]/70" : "orb:bg-[#101318]/70")}
        />
        <span
          className="orb:w-1.5 orb:h-1.5 orb:rounded-full"
          style={{ backgroundColor: tokens.accentSolid }}
        />
      </div>
      <div className="orb:flex-1 orb:flex orb:gap-1">
        <div
          className={cn(
            "orb:w-3 orb:rounded-[4px] orb:flex orb:flex-col orb:items-center orb:pt-1",
            isDark ? "orb:bg-[#24262d]" : "orb:bg-white/80",
          )}
        >
          <span
            className="orb:w-2 orb:h-2 orb:rounded-[2px]"
            style={{ backgroundColor: tokens.accentSoft }}
          />
        </div>
        <div className="orb:flex-1 orb:grid orb:grid-cols-2 orb:gap-1">
          <div
            className={cn(
              "orb:rounded-[4px] orb:border",
              isDark ? "orb:bg-[#2d2f33] orb:border-white/8" : "orb:bg-[#f7f8fb] orb:border-white",
            )}
          />
          <div
            className={cn(
              "orb:rounded-[4px] orb:border orb:flex orb:items-end orb:p-0.5",
              isDark ? "orb:bg-[#2d2f33] orb:border-white/8" : "orb:bg-[#f7f8fb] orb:border-white",
            )}
          >
            <div
              className="orb:w-full orb:h-2 orb:rounded-[2px]"
              style={{ backgroundColor: tokens.accentSolid, opacity: 0.7 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export interface ThemeSelectorProps {
  variant?: SelectVariant | "preview";
  onSelect?: (mode: ThemeMode) => void;
  disabled?: boolean;
  syncNote?: string | false;
}

export function ThemeSelector({ onSelect, disabled = false, variant = "preview", syncNote }: ThemeSelectorProps) {
  const { theme, resolvedTheme, accentColor, setThemeMode, syncStatus } = useTheme();
  const effectiveAccent = accentColor ?? DEFAULT_ACCENT_COLOR;

  function handleChoose(next: ThemeMode) {
    if (disabled) return;
    setThemeMode(next);
    onSelect?.(next);
  }

  if (variant !== "preview") return <Select variant={variant} aria-label="Тема оформления" value={theme} disabled={disabled} loading={syncStatus.pending} onValueChange={v => handleChoose(v as ThemeMode)} options={THEME_OPTIONS.map(opt => ({ value: opt.id, label: opt.label, icon: <opt.icon size={16} />, description: opt.id === "system" ? "Настройки устройства" : opt.id === "dark" ? "Тёмный интерфейс" : "Светлый интерфейс" }))} error={syncStatus.phase === "error" ? syncStatus.error ?? "Не удалось сохранить" : undefined} />;
  return (
    <div className="orb:space-y-3">
      <div
        role="group"
        aria-label="Выбор оформления"
        className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-3 orb:gap-2"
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
                "orb:relative orb:min-h-[44px] orb:rounded-[14px] orb:border orb:p-2 orb:text-left orb:transition-[background-color,border-color] orb:duration-[120ms] orb:ease-[var(--ease)] orb:cursor-pointer orb:flex orb:sm:flex-col orb:items-center orb:sm:items-stretch orb:gap-3 orb:sm:gap-2",
                selected
                  ? "orb:bg-[var(--accent-soft)] orb:border-[var(--accent-ink)] orb:text-[var(--accent-ink)]"
                  : "orb:bg-[var(--raised)] orb:border-[var(--border)] orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
              )}
            >
              <div className="orb:flex orb:items-center orb:justify-center">
                <ThemePreviewThumbnail mode={opt.id} accentHex={effectiveAccent} />
              </div>
              <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:min-w-0 orb:flex-1">
                <div className="orb:flex orb:items-center orb:gap-1.5 orb:min-w-0">
                  <Icon className="orb:w-4 orb:h-4 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="orb:text-[13px] orb:leading-[18px] orb:font-medium orb:truncate">
                    {opt.label}
                  </span>
                </div>
                {selected && (
                  <span
                    className="orb:w-5 orb:h-5 orb:rounded-full orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:inline-flex orb:items-center orb:justify-center orb:shrink-0"
                    aria-hidden="true"
                  >
                    <Check className="orb:w-3.5 orb:h-3.5" strokeWidth={2.25} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2 orb:text-[12px] orb:leading-[18px] orb:text-[var(--muted)]"
      >
        <span>
          {theme === "system"
            ? `Сейчас: ${resolvedTheme === "dark" ? "тёмная" : "светлая"}${syncNote === false ? "" : " · "}`
            : ""}
          {syncNote === false
            ? null
            : (syncNote ?? "Оформление сохраняется в аккаунте и синхронизируется между устройствами")}
        </span>
        {syncStatus.pending && (
          <span className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-[var(--accent-ink)]">
            <InlineLoader size={16} />
            <span>Сохранение...</span>
          </span>
        )}
        {syncStatus.offlinePending && (
          <span className="orb:text-[var(--warning)]">Не синхронизировано</span>
        )}
        {(syncStatus.conflict || syncStatus.phase === "error") && (
          <div className="orb:flex orb:items-center orb:gap-2">
            <span className="orb:text-[var(--danger)]">
              {syncStatus.error ?? "Не удалось сохранить"}
            </span>
            {syncStatus.retry && (
              <Button
                variant="secondary"
                className="orb:min-h-[28px] orb:px-2.5 orb:text-[11px]"
                onClick={syncStatus.retry}
              >
                Повторить
              </Button>
            )}
            {syncStatus.cancel && (
              <Button
                variant="ghost"
                className="orb:min-h-[28px] orb:px-2 orb:text-[11px]"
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
