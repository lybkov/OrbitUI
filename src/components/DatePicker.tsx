import { Calendar as CalendarIcon, CalendarRange, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { BottomSheet } from "./Modal";
import { Popover } from "./Popover";

export type DateOnly = string; // YYYY-MM-DD

export interface DateRange {
  from: DateOnly;
  to: DateOnly;
}

export type PeriodValue =
  | { kind: "all" }
  | { kind: "preset"; id: string; range: DateRange }
  | { kind: "custom"; range: DateRange };

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateOnly(value: string): value is DateOnly {
  const m = DATE_ONLY_RE.exec(value);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function addCalendarDays(dateOnly: DateOnly, deltaDays: number): DateOnly {
  const m = DATE_ONLY_RE.exec(dateOnly);
  if (!m) return dateOnly;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + deltaDays));
  const y = String(d.getUTCFullYear()).padStart(4, "0");
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const da = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

export function getTodayInTimeZone(timeZone: string): DateOnly {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    const now = new Date();
    const y = String(now.getFullYear()).padStart(4, "0");
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
}

function getDaysInMonth(year: number, month1to12: number): number {
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

function toMonthKey(dateOnly: DateOnly): string {
  return dateOnly.slice(0, 7);
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yStr, mStr] = monthKey.split("-");
  const d = new Date(Date.UTC(Number(yStr), Number(mStr) - 1 + deltaMonths, 1));
  return `${String(d.getUTCFullYear()).padStart(4, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function resolvePeriodPreset(presetId: string, timeZone: string): PeriodValue {
  const today = getTodayInTimeZone(timeZone);
  if (presetId === "all") return { kind: "all" };
  if (presetId === "today") return { kind: "preset", id: "today", range: { from: today, to: today } };
  if (presetId === "7d") {
    return { kind: "preset", id: "7d", range: { from: addCalendarDays(today, -6), to: today } };
  }
  if (presetId === "14d") {
    return { kind: "preset", id: "14d", range: { from: addCalendarDays(today, -13), to: today } };
  }
  if (presetId === "30d") {
    return { kind: "preset", id: "30d", range: { from: addCalendarDays(today, -29), to: today } };
  }
  if (presetId === "this_month") {
    const start = `${today.slice(0, 7)}-01`;
    return { kind: "preset", id: "this_month", range: { from: start, to: today } };
  }
  if (presetId === "last_month") {
    const prevMonth = shiftMonthKey(today.slice(0, 7), -1);
    const parts = prevMonth.split("-").map(Number);
    const py = parts[0] ?? 2026;
    const pm = parts[1] ?? 1;
    const lastDay = String(getDaysInMonth(py, pm)).padStart(2, "0");
    return {
      kind: "preset",
      id: "last_month",
      range: { from: `${prevMonth}-01`, to: `${prevMonth}-${lastDay}` },
    };
  }
  return { kind: "preset", id: "30d", range: { from: addCalendarDays(today, -29), to: today } };
}

export function formatDateShort(dateOnly: DateOnly, locale = "ru-RU"): string {
  const m = DATE_ONLY_RE.exec(dateOnly);
  if (!m) return dateOnly;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(d);
}

export function formatDateNumeric(dateOnly: DateOnly): string {
  const m = DATE_ONLY_RE.exec(dateOnly);
  if (!m) return dateOnly;
  return `${m[3]}.${m[2]}.${m[1]}`;
}

export function formatDateFull(dateOnly: DateOnly, locale = "ru-RU"): string {
  const m = DATE_ONLY_RE.exec(dateOnly);
  if (!m) return dateOnly;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

const PRESET_LABELS: Record<string, string> = {
  today: "Сегодня",
  "7d": "7 дней",
  "14d": "14 дней",
  "30d": "30 дней",
  this_month: "Этот месяц",
  last_month: "Прошлый месяц",
  all: "Всё время",
  custom: "Свой период",
};

const TRIGGER_PRESET_LABELS: Record<string, string> = {
  today: "Сегодня",
  "7d": "Последние 7 дней",
  "14d": "Последние 14 дней",
  "30d": "Последние 30 дней",
  this_month: "Этот месяц",
  last_month: "Прошлый месяц",
};

export function formatPeriodLabel(value: PeriodValue, locale = "ru-RU"): string {
  if (value.kind === "all") return "Всё время";
  if (value.kind === "preset" && TRIGGER_PRESET_LABELS[value.id]) {
    return TRIGGER_PRESET_LABELS[value.id] ?? "Выбрать период";
  }
  if (value.range.from === value.range.to) {
    return formatDateFull(value.range.from, locale);
  }
  return `${formatDateShort(value.range.from, locale)} — ${formatDateShort(value.range.to, locale)}`;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return isMobile;
}

const WEEKDAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

interface MonthGridProps {
  monthKey: string;
  selectedDate: DateOnly | null;
  todayDate: DateOnly;
  min?: DateOnly;
  max?: DateOnly;
  locale: string;
  onMonthChange: (nextMonthKey: string) => void;
  onSelectDate: (date: DateOnly) => void;
}

function MonthGrid({
  monthKey,
  selectedDate,
  todayDate,
  min,
  max,
  locale,
  onMonthChange,
  onSelectDate,
}: MonthGridProps) {
  const mkParts = monthKey.split("-").map(Number);
  const year = mkParts[0] ?? 2026;
  const month = mkParts[1] ?? 1;
  const firstOfMonth = `${monthKey}-01`;
  const firstDow = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7; // Mon=0
  const daysInMonth = getDaysInMonth(year, month);

  const monthTitle = useMemo(() => {
    const d = new Date(Date.UTC(year, month - 1, 1));
    const raw = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    }).format(d);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [locale, month, year]);

  const cells: Array<{ date: DateOnly; inMonth: boolean }> = [];
  for (let i = firstDow - 1; i >= 0; i -= 1) {
    cells.push({ date: addCalendarDays(firstOfMonth, -(i + 1)), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ date: `${monthKey}-${String(d).padStart(2, "0")}`, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1]?.date ?? firstOfMonth;
    cells.push({ date: addCalendarDays(last, 1), inMonth: false });
  }

  const gridContainerRef = useRef<HTMLDivElement>(null);
  const [narrowCalendar, setNarrowCalendar] = useState(false);

  useEffect(() => {
    const el = gridContainerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setNarrowCalendar(w < 308);
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={gridContainerRef} className="orb:space-y-3 orb:w-full orb:min-w-0">
      <div className="orb:flex orb:items-center orb:justify-between orb:gap-2">
        <button
          type="button"
          aria-label="Предыдущий месяц"
          onClick={() => onMonthChange(shiftMonthKey(monthKey, -1))}
          className="orb:w-11 orb:h-11 orb:md:w-8 orb:md:h-8 orb:rounded-[10px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:cursor-pointer orb:shrink-0"
        >
          <ChevronLeft className="orb:w-4 orb:h-4" aria-hidden="true" />
        </button>
        <span className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)] orb:truncate">
          {monthTitle}
        </span>
        <button
          type="button"
          aria-label="Следующий месяц"
          onClick={() => onMonthChange(shiftMonthKey(monthKey, 1))}
          className="orb:w-11 orb:h-11 orb:md:w-8 orb:md:h-8 orb:rounded-[10px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:cursor-pointer orb:shrink-0"
        >
          <ChevronRight className="orb:w-4 orb:h-4" aria-hidden="true" />
        </button>
      </div>

      {narrowCalendar ? (
        <div className="orb:flex orb:flex-wrap orb:gap-1.5">
          {cells
            .filter((c) => c.inMonth)
            .map(({ date }) => {
              const isSelected = selectedDate === date;
              const isToday = todayDate === date;
              const isDisabled = Boolean((min && date < min) || (max && date > max));
              const dayNum = Number(date.slice(8, 10));
              return (
                <button
                  key={date}
                  type="button"
                  disabled={isDisabled}
                  aria-label={formatDateFull(date, locale)}
                  aria-pressed={isSelected}
                  onClick={() => onSelectDate(date)}
                  className={cn(
                    "orb:min-h-[44px] orb:min-w-[44px] orb:rounded-[10px] orb:text-[13px] tabular-nums orb:inline-flex orb:items-center orb:justify-center orb:transition-colors orb:cursor-pointer",
                    isSelected
                      ? "orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:font-semibold"
                      : isToday
                        ? "orb:border orb:border-[var(--accent-ink)] orb:text-[var(--accent-ink)] orb:font-semibold orb:hover:bg-[var(--accent-soft)]"
                        : "orb:text-[var(--text)] orb:bg-[var(--input)] orb:hover:bg-[var(--raised)]",
                    isDisabled && "orb:opacity-30 orb:cursor-not-allowed orb:pointer-events-none",
                  )}
                >
                  {dayNum}
                </button>
              );
            })}
        </div>
      ) : (
      <div className="orb:grid orb:grid-cols-7 orb:gap-1 orb:text-center">
        {WEEKDAYS_RU.map((wd) => (
          <span
            key={wd}
            className="orb:text-[11px] orb:leading-[16px] orb:font-medium orb:text-[var(--muted)] orb:py-1"
          >
            {wd}
          </span>
        ))}
        {cells.map(({ date, inMonth }) => {
          const isSelected = selectedDate === date;
          const isToday = todayDate === date;
          const isDisabled = Boolean((min && date < min) || (max && date > max));
          const dayNum = Number(date.slice(8, 10));
          return (
            <button
              key={date}
              type="button"
              disabled={isDisabled}
              aria-label={formatDateFull(date, locale)}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(date)}
              className={cn(
                "orb:h-9 orb:w-9 orb:mx-auto orb:rounded-[10px] orb:text-[13px] tabular-nums orb:inline-flex orb:items-center orb:justify-center orb:transition-colors orb:cursor-pointer",
                isSelected
                  ? "orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:font-semibold"
                  : isToday
                    ? "orb:border orb:border-[var(--accent-ink)] orb:text-[var(--accent-ink)] orb:font-semibold orb:hover:bg-[var(--accent-soft)]"
                    : inMonth
                      ? "orb:text-[var(--text)] orb:hover:bg-[var(--input)]"
                      : "orb:text-[var(--muted)] orb:opacity-55 orb:hover:bg-[var(--input)]",
                isDisabled && "orb:opacity-30 orb:cursor-not-allowed orb:pointer-events-none",
              )}
            >
              {dayNum}
            </button>
          );
        })}
      </div>
      )}
    </div>
  );
}

export interface DatePickerProps {
  value: DateOnly | null;
  onChange: (value: DateOnly | null) => void;
  min?: DateOnly;
  max?: DateOnly;
  locale?: string;
  timeZone?: string;
  format?: "full" | "numeric";
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
  showArrow?: boolean;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  min,
  max,
  locale = "ru-RU",
  timeZone = "UTC",
  format = "full",
  disabled = false,
  placeholder = "Выберите дату",
  id,
  "aria-label": ariaLabel,
  showArrow = true,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobileViewport();
  const todayDate = useMemo(() => getTodayInTimeZone(timeZone), [timeZone]);
  const [monthKey, setMonthKey] = useState(() =>
    toMonthKey(value && isValidDateOnly(value) ? value : todayDate),
  );

  useEffect(() => {
    if (open) {
      setMonthKey(toMonthKey(value && isValidDateOnly(value) ? value : todayDate));
    }
  }, [open, todayDate, value]);

  const label =
    value && isValidDateOnly(value)
      ? format === "numeric"
        ? formatDateNumeric(value)
        : formatDateFull(value, locale)
      : placeholder;

  const trigger = (
    <Button
      id={id}
      type="button"
      variant="secondary"
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      onClick={() => setOpen((v) => !v)}
      className={cn("orb:w-full orb:h-[var(--input-h)] orb:justify-between orb:font-normal tabular-nums", className)}
    >
      <span className={cn("orb:truncate", !value && "orb:text-[var(--muted)]")}>{label}</span>
      <CalendarIcon className="orb:w-4 orb:h-4 orb:text-[var(--secondary)] orb:shrink-0" aria-hidden="true" />
    </Button>
  );

  const calendar = (
    <MonthGrid
      monthKey={monthKey}
      selectedDate={value}
      todayDate={todayDate}
      min={min}
      max={max}
      locale={locale}
      onMonthChange={setMonthKey}
      onSelectDate={(date) => {
        onChange(date);
        setOpen(false);
      }}
    />
  );

  if (isMobile) {
    return (
      <>
        {trigger}
        <BottomSheet open={open} onOpenChange={setOpen} title="Выбрать дату">
          {calendar}
        </BottomSheet>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen} align="start" showArrow={showArrow} trigger={trigger} className="orb:w-[310px] orb:p-4 orb:rounded-[16px]">
      {calendar}
    </Popover>
  );
}

const DEFAULT_PRESETS = ["today", "7d", "14d", "30d", "this_month", "last_month", "all", "custom"];

export interface DateRangePickerProps {
  value: PeriodValue;
  onChange: (value: PeriodValue) => void;
  timeZone: string;
  locale?: string;
  presets?: string[];
  min?: DateOnly;
  max?: DateOnly;
  disabled?: boolean;
  showArrow?: boolean;
  className?: string;
}

export function DateRangePicker({
  value,
  onChange,
  timeZone,
  locale = "ru-RU",
  presets = DEFAULT_PRESETS,
  min,
  max,
  disabled = false,
  showArrow = true,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PeriodValue>(value);
  const isMobile = useIsMobileViewport();
  const titleId = useId();
  const todayDate = useMemo(() => getTodayInTimeZone(timeZone), [timeZone]);

  useEffect(() => {
    if (open) {
      setDraft(value);
    }
  }, [open, value]);

  const activePresetId =
    draft.kind === "all" ? "all" : draft.kind === "preset" ? draft.id : "custom";

  const customError = useMemo(() => {
    if (draft.kind !== "custom") return null;
    if (!isValidDateOnly(draft.range.from) || !isValidDateOnly(draft.range.to)) {
      return "Укажите обе даты периода";
    }
    if (draft.range.from > draft.range.to) {
      return "Дата начала не может быть позже даты окончания";
    }
    if (min && draft.range.from < min) {
      return `Дата начала не может быть раньше ${formatDateShort(min, locale)}`;
    }
    if (max && draft.range.to > max) {
      return `Дата окончания не может быть позже ${formatDateShort(max, locale)}`;
    }
    return null;
  }, [draft, locale, max, min]);

  const handleSelectPreset = (presetId: string) => {
    if (presetId === "custom") {
      const baseRange: DateRange =
        draft.kind === "all"
          ? { from: addCalendarDays(todayDate, -29), to: todayDate }
          : draft.range;
      setDraft({ kind: "custom", range: baseRange });
      return;
    }
    setDraft(resolvePeriodPreset(presetId, timeZone));
  };

  const handleApply = () => {
    if (customError) return;
    onChange(draft);
    setOpen(false);
  };

  const handleCancel = () => {
    setDraft(value);
    setOpen(false);
  };

  const triggerLabel = formatPeriodLabel(value, locale);

  const trigger = (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled}
      aria-label={`Период: ${triggerLabel}`}
      onClick={() => setOpen((v) => !v)}
      className={cn("orb:gap-2 orb:font-medium", className)}
    >
      <CalendarRange className="orb:w-4 orb:h-4 orb:text-[var(--secondary)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="orb:text-[13px] orb:leading-[18px] orb:truncate orb:max-w-[200px]">{triggerLabel}</span>
      <ChevronDown className="orb:w-4 orb:h-4 orb:text-[var(--secondary)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
    </Button>
  );

  const body = (
    <div className="orb:space-y-3">
      {!isMobile && (
        <div className="orb:flex orb:items-center orb:justify-between">
          <span id={titleId} className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)]">
            Выбрать период
          </span>
        </div>
      )}

      <div className="orb:grid orb:grid-cols-2 orb:gap-2">
        {presets.map((presetId) => {
          const selected = activePresetId === presetId;
          return (
            <Button
              key={presetId}
              type="button"
              variant="secondary"
              aria-pressed={selected}
              onClick={() => handleSelectPreset(presetId)}
              className={cn(
                "orb:justify-start orb:text-[13px] orb:font-medium",
                selected &&
                  "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:border-[color-mix(in_srgb,var(--accent)_35%,transparent)]",
              )}
            >
              {PRESET_LABELS[presetId] ?? presetId}
            </Button>
          );
        })}
      </div>

      {draft.kind === "custom" && (
        <div className="orb:space-y-2 orb:pt-2 orb:border-t orb:border-[var(--divider)]">
          <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-2">
            <div>
              <label className="orb:block orb:text-[12px] orb:text-[var(--secondary)] orb:mb-1">От</label>
              <DatePicker
                value={draft.range.from}
                max={max}
                min={min}
                locale={locale}
                timeZone={timeZone}
                aria-label="Дата начала периода"
                onChange={(nextFrom) => {
                  if (!nextFrom) return;
                  setDraft({
                    kind: "custom",
                    range: { from: nextFrom, to: draft.range.to },
                  });
                }}
              />
            </div>
            <div>
              <label className="orb:block orb:text-[12px] orb:text-[var(--secondary)] orb:mb-1">До</label>
              <DatePicker
                value={draft.range.to}
                max={max}
                min={min}
                locale={locale}
                timeZone={timeZone}
                aria-label="Дата окончания периода"
                onChange={(nextTo) => {
                  if (!nextTo) return;
                  setDraft({
                    kind: "custom",
                    range: { from: draft.range.from, to: nextTo },
                  });
                }}
              />
            </div>
          </div>
          {customError && (
            <p role="alert" className="orb:text-[12px] orb:text-[var(--danger)]">
              {customError}
            </p>
          )}
        </div>
      )}

      <div className="orb:flex orb:items-center orb:justify-end orb:gap-2 orb:pt-2 orb:border-t orb:border-[var(--divider)]">
        <Button type="button" variant="secondary" onClick={handleCancel}>
          Отмена
        </Button>
        <Button type="button" variant="primary" disabled={Boolean(customError)} onClick={handleApply}>
          Применить
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {trigger}
        <BottomSheet open={open} onOpenChange={(next) => (next ? setOpen(true) : handleCancel())} title="Выбрать период">
          {body}
        </BottomSheet>
      </>
    );
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) handleCancel();
        else setOpen(true);
      }}
      align="end"
      showArrow={showArrow}
      trigger={trigger}
      className="orb:w-[344px] orb:p-4 orb:rounded-[16px]"
    >
      {body}
    </Popover>
  );
}
