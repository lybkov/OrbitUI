import { ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Pin, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { DateOnly, addCalendarDays, formatDateFull, getTodayInTimeZone } from "./DatePicker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { EmptyState, ErrorState, SkeletonBlock } from "./States";

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: DateOnly;
  end?: DateOnly;
  allDay: boolean;
  pinned?: boolean;
  tone?: "accent" | "success" | "warning" | "danger" | "neutral";
}

function parseDateParts(dateOnly: DateOnly): { year: number; month: number; day: number } {
  const parts = dateOnly.split("-").map(Number);
  return { year: parts[0] ?? 2026, month: parts[1] ?? 1, day: parts[2] ?? 1 };
}

function calendarDaysDiff(from: DateOnly, to: DateOnly): number {
  const a = parseDateParts(from);
  const b = parseDateParts(to);
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcB - utcA) / 86_400_000);
}

export function formatRelativeCalendarDate(
  targetDate: DateOnly,
  todayDate: DateOnly,
  locale = "ru-RU",
): string {
  const diff = calendarDaysDiff(todayDate, targetDate);
  if (diff === 0) return "Сегодня";
  if (diff === 1) return "Завтра";
  if (diff === -1) return "Вчера";
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  return rtf.format(diff, "day");
}

export interface RelativeDateProps {
  date: DateOnly;
  todayDate: DateOnly;
  locale?: string;
  className?: string;
}

export function RelativeDate({ date, todayDate, locale = "ru-RU", className }: RelativeDateProps) {
  const rel = formatRelativeCalendarDate(date, todayDate, locale);
  const full = formatDateFull(date, locale);
  return (
    <time dateTime={date} title={full} className={cn("orb:text-[12px] orb:leading-[16px] orb:text-[var(--secondary)]", className)}>
      {rel} · {full}
    </time>
  );
}

export interface DateTileProps {
  date: DateOnly;
  isToday?: boolean;
  locale?: string;
  className?: string;
}

export function DateTile({ date, isToday = false, locale = "ru-RU", className }: DateTileProps) {
  const { year, month, day } = parseDateParts(date);
  const monthLabel = useMemo(() => {
    const d = new Date(Date.UTC(year, month - 1, day));
    return new Intl.DateTimeFormat(locale, { timeZone: "UTC", month: "short" })
      .format(d)
      .replace(/\.$/, "");
  }, [day, locale, month, year]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "orb:w-12 orb:h-[52px] orb:rounded-[12px] orb:flex orb:flex-col orb:items-center orb:justify-center orb:shrink-0 orb:select-none orb:border",
        isToday
          ? "orb:bg-[var(--accent-soft)] orb:border-[color-mix(in_srgb,var(--accent)_35%,transparent)] orb:text-[var(--accent-ink)]"
          : "orb:bg-[var(--input)] orb:border-[var(--border)] orb:text-[var(--text)]",
        className,
      )}
    >
      <span className="orb:text-[20px] orb:leading-[22px] orb:font-semibold tabular-nums">{day}</span>
      <span className="orb:text-[11px] orb:leading-[13px] orb:font-medium orb:uppercase orb:tracking-wide">
        {monthLabel}
      </span>
    </div>
  );
}

export interface EventListItemProps {
  event: CalendarEvent;
  todayDate: DateOnly;
  locale?: string;
  highlighted?: boolean;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
}

export function EventListItem({
  event,
  todayDate,
  locale = "ru-RU",
  highlighted = false,
  onEdit,
  onDelete,
}: EventListItemProps) {
  const isToday = event.start === todayDate;

  return (
    <div
      data-search-target={`event-${event.id}`}
      className={cn(
        "orb:min-h-[76px] orb:py-3 orb:px-4 orb:flex orb:items-center orb:justify-between orb:gap-3 orb:transition-colors",
        highlighted && "orb:bg-[var(--accent-soft)]/50",
      )}
    >
      <div className="orb:flex orb:items-center orb:gap-3.5 orb:min-w-0 orb:flex-1">
        <DateTile date={event.start} isToday={isToday} locale={locale} />
        <div className="orb:min-w-0 orb:flex-1 orb:space-y-1">
          <div className="orb:flex orb:items-center orb:gap-2 orb:flex-wrap">
            <span className="orb:text-[14px] orb:leading-[20px] orb:font-medium orb:text-[var(--heading)] orb:break-words">
              {event.title}
            </span>
            {event.pinned && (
              <Badge tone="accent">
                <Pin className="orb:w-3 orb:h-3" aria-hidden="true" />
                <span>Закреплено</span>
              </Badge>
            )}
          </div>
          {event.description && (
            <p className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--secondary)] orb:line-clamp-2">
              {event.description}
            </p>
          )}
          <RelativeDate date={event.start} todayDate={todayDate} locale={locale} />
        </div>
      </div>

      {(onEdit || onDelete) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              aria-label={`Действия для события ${event.title}`}
              className="orb:w-[44px] orb:px-0 orb:md:w-auto orb:md:px-2 orb:shrink-0"
            >
              <MoreHorizontal className="orb:w-4 orb:h-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onEdit && (
              <DropdownMenuItem onSelect={() => onEdit(event)}>
                <Pencil className="orb:w-4 orb:h-4" aria-hidden="true" />
                <span>Редактировать</span>
              </DropdownMenuItem>
            )}
            {onDelete && (
              <DropdownMenuItem
                className="orb:text-[var(--danger)]"
                onSelect={() => onDelete(event)}
              >
                <Trash2 className="orb:w-4 orb:h-4" aria-hidden="true" />
                <span>Удалить</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

export interface EventGroupProps {
  title: string;
  events: CalendarEvent[];
  todayDate: DateOnly;
  locale?: string;
  highlightedEventId?: string | null;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
}

export function EventGroup({
  title,
  events,
  todayDate,
  locale = "ru-RU",
  highlightedEventId,
  onEdit,
  onDelete,
}: EventGroupProps) {
  if (events.length === 0) return null;
  return (
    <section aria-label={title}>
      <div className="orb:px-4 orb:py-2 orb:bg-[var(--input)]/70 orb:border-y orb:border-[var(--divider)] orb:first:border-t-0 orb:flex orb:items-center orb:justify-between">
        <h3 className="orb:text-[12px] orb:leading-[16px] orb:font-semibold orb:uppercase orb:tracking-wider orb:text-[var(--secondary)]">
          {title}
        </h3>
        <span className="orb:text-[12px] orb:text-[var(--muted)] tabular-nums">{events.length}</span>
      </div>
      <div className="orb:divide-y orb:divide-[var(--divider)]">
        {events.map((event) => (
          <EventListItem
            key={event.id}
            event={event}
            todayDate={todayDate}
            locale={locale}
            highlighted={highlightedEventId === event.id}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
}

export interface AgendaListProps {
  events: CalendarEvent[];
  timeZone: string;
  todayDate?: DateOnly;
  locale?: string;
  state?: "ready" | "loading" | "empty" | "error";
  highlightedEventId?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
  groupByPeriod?: boolean;
}

export function AgendaList({
  events,
  timeZone,
  todayDate: todayOverride,
  locale = "ru-RU",
  state = "ready",
  highlightedEventId,
  emptyTitle = "Событий пока нет",
  emptyDescription = "Добавьте событие, чтобы не пропустить важную дату.",
  onRetry,
  onEdit,
  onDelete,
  groupByPeriod = true,
}: AgendaListProps) {
  const todayDate = todayOverride ?? getTodayInTimeZone(timeZone);

  const { todayEvents, upcomingEvents, pastEvents } = useMemo(() => {
    const todayList: CalendarEvent[] = [];
    const upcomingList: CalendarEvent[] = [];
    const pastList: CalendarEvent[] = [];
    for (const ev of events) {
      if (ev.start === todayDate) todayList.push(ev);
      else if (ev.start > todayDate) upcomingList.push(ev);
      else pastList.push(ev);
    }
    const ascSort = (a: CalendarEvent, b: CalendarEvent) =>
      a.start.localeCompare(b.start) || a.id.localeCompare(b.id);
    const descSort = (a: CalendarEvent, b: CalendarEvent) =>
      b.start.localeCompare(a.start) || a.id.localeCompare(b.id);
    todayList.sort(ascSort);
    upcomingList.sort(ascSort);
    pastList.sort(descSort);
    return { todayEvents: todayList, upcomingEvents: upcomingList, pastEvents: pastList };
  }, [events, todayDate]);

  if (state === "loading") {
    return (
      <Card className="orb:p-4 orb:space-y-3" aria-busy="true">
        <SkeletonBlock className="orb:h-16 orb:w-full orb:rounded-[12px]" />
        <SkeletonBlock className="orb:h-16 orb:w-full orb:rounded-[12px]" />
        <SkeletonBlock className="orb:h-16 orb:w-full orb:rounded-[12px]" />
      </Card>
    );
  }

  if (state === "error") {
    return <ErrorState message="Не удалось загрузить события" onRetry={onRetry} />;
  }

  if (state === "empty" || events.length === 0) {
    return <EmptyState variant={groupByPeriod ? "page" : "card"} title={emptyTitle} description={emptyDescription} />;
  }

  if (!groupByPeriod) {
    return (
      <Card className="orb:p-0 orb:overflow-hidden orb:divide-y orb:divide-[var(--divider)]">
        {events.map((event) => (
          <EventListItem
            key={event.id}
            event={event}
            todayDate={todayDate}
            locale={locale}
            highlighted={highlightedEventId === event.id}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </Card>
    );
  }

  return (
    <Card className="orb:p-0 orb:overflow-hidden">
      <EventGroup
        title="Сегодня"
        events={todayEvents}
        todayDate={todayDate}
        locale={locale}
        highlightedEventId={highlightedEventId}
        onEdit={onEdit}
        onDelete={onDelete}
      />
      <EventGroup
        title="Предстоящие"
        events={upcomingEvents}
        todayDate={todayDate}
        locale={locale}
        highlightedEventId={highlightedEventId}
        onEdit={onEdit}
        onDelete={onDelete}
      />
      <EventGroup
        title="Прошедшие"
        events={pastEvents}
        todayDate={todayDate}
        locale={locale}
        highlightedEventId={highlightedEventId}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </Card>
  );
}

export interface CalendarViewProps {
  month: string; // YYYY-MM
  selectedDate: DateOnly;
  events: CalendarEvent[];
  locale?: string;
  timeZone: string;
  todayDate?: DateOnly;
  state?: "ready" | "loading" | "refreshing" | "error";
  hasCachedData?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onMonthChange: (month: string) => void;
  onSelectDate: (date: DateOnly) => void;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
}

const WEEKDAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function getCalendarVisibleRange(monthKey: string): { from: DateOnly; to: DateOnly } {
  const parts = monthKey.split("-").map(Number);
  const year = parts[0] ?? 2026;
  const mon = parts[1] ?? 1;
  const firstOfMonth = `${monthKey}-01`;
  const firstDow = (new Date(Date.UTC(year, mon - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const from = addCalendarDays(firstOfMonth, -firstDow);
  const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7;
  const to = addCalendarDays(from, totalCells - 1);
  return { from, to };
}

function shiftMonth(monthKey: string, delta: number): string {
  const parts = monthKey.split("-").map(Number);
  const y = parts[0] ?? 2026;
  const m = parts[1] ?? 1;
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${String(d.getUTCFullYear()).padStart(4, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function CalendarView({
  month,
  selectedDate,
  events,
  locale = "ru-RU",
  timeZone,
  todayDate: todayOverride,
  state = "ready",
  hasCachedData = false,
  errorMessage,
  onRetry,
  onMonthChange,
  onSelectDate,
  onEdit,
  onDelete,
}: CalendarViewProps) {
  const todayDate = todayOverride ?? getTodayInTimeZone(timeZone);
  const monthParts = month.split("-").map(Number);
  const year = monthParts[0] ?? 2026;
  const mon = monthParts[1] ?? 1;
  const gridHostRef = useRef<HTMLDivElement>(null);
  const [narrowMode, setNarrowMode] = useState(false);

  useEffect(() => {
    const el = gridHostRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setNarrowMode(w < 332);
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const monthTitle = useMemo(() => {
    const d = new Date(Date.UTC(year, mon - 1, 1));
    const raw = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    }).format(d);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [locale, mon, year]);

  const eventsByDate = useMemo(() => {
    const map = new Map<DateOnly, CalendarEvent[]>();
    for (const ev of events) {
      const existing = map.get(ev.start) ?? [];
      existing.push(ev);
      map.set(ev.start, existing);
    }
    return map;
  }, [events]);

  const cells = useMemo(() => {
    const firstOfMonth = `${month}-01`;
    const firstDow = (new Date(Date.UTC(year, mon - 1, 1)).getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
    const list: Array<{ date: DateOnly; inMonth: boolean }> = [];
    for (let i = firstDow - 1; i >= 0; i -= 1) {
      list.push({ date: addCalendarDays(firstOfMonth, -(i + 1)), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({ date: `${month}-${String(d).padStart(2, "0")}`, inMonth: true });
    }
    while (list.length % 7 !== 0) {
      const last = list[list.length - 1]?.date ?? firstOfMonth;
      list.push({ date: addCalendarDays(last, 1), inMonth: false });
    }
    return list;
  }, [mon, month, year]);

  const selectedDayEvents = useMemo(
    () => eventsByDate.get(selectedDate) ?? [],
    [eventsByDate, selectedDate],
  );

  return (
    <div className="orb:grid orb:grid-cols-1 orb:lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] orb:gap-4 orb:items-start">
      <Card className="orb:p-4 orb:sm:p-5 orb:space-y-4">
        <div ref={gridHostRef} className="orb:space-y-4 orb:min-w-0">
        <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2">
          <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
            <h2 className="orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)]">
              {monthTitle}
            </h2>
            {state === "refreshing" && (
              <span className="orb:text-[12px] orb:text-[var(--secondary)]">Обновление…</span>
            )}
          </div>
          <div className="orb:flex orb:items-center orb:gap-1.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                onMonthChange(todayDate.slice(0, 7));
                onSelectDate(todayDate);
              }}
            >
              Сегодня
            </Button>
            <Button
              type="button"
              variant="secondary"
              aria-label="Предыдущий месяц"
              onClick={() => onMonthChange(shiftMonth(month, -1))}
              className="orb:px-2.5"
            >
              <ChevronLeft className="orb:w-4 orb:h-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              aria-label="Следующий месяц"
              onClick={() => onMonthChange(shiftMonth(month, 1))}
              className="orb:px-2.5"
            >
              <ChevronRight className="orb:w-4 orb:h-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {state === "error" && hasCachedData && (
          <div
            role="alert"
            className="orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2 orb:rounded-[12px] orb:border orb:border-[color-mix(in_srgb,var(--danger)_30%,transparent)] orb:bg-[var(--danger-soft)] orb:px-3 orb:py-2 orb:text-[12px] orb:text-[var(--danger)]"
          >
            <span>{errorMessage ?? "Не удалось обновить события. Показаны сохранённые данные."}</span>
            {onRetry && (
              <Button type="button" variant="secondary" onClick={onRetry}>
                Повторить
              </Button>
            )}
          </div>
        )}

        {state === "loading" ? (
          <div className="orb:grid orb:grid-cols-7 orb:gap-1" aria-busy="true">
            {Array.from({ length: 35 }).map((_, i) => (
              <SkeletonBlock key={i} className="orb:h-11 orb:w-full orb:rounded-[12px]" />
            ))}
          </div>
        ) : state === "error" && !hasCachedData ? (
          <ErrorState
            message={errorMessage ?? "Не удалось загрузить события за выбранный месяц"}
            onRetry={onRetry}
          />
        ) : narrowMode ? (
        <div className="orb:flex orb:flex-wrap orb:gap-1.5" role="list" aria-label="Даты месяца">
          {cells
            .filter((c) => c.inMonth)
            .map(({ date }) => {
              const dayEvents = eventsByDate.get(date) ?? [];
              const isSelected = selectedDate === date;
              const isToday = todayDate === date;
              const dayNum = Number(date.slice(8, 10));
              const label =
                dayEvents.length > 0
                  ? `${formatDateFull(date, locale)}, событий: ${dayEvents.length}`
                  : formatDateFull(date, locale);
              return (
                <button
                  key={date}
                  type="button"
                  aria-label={label}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => onSelectDate(date)}
                  className={cn(
                    "orb:min-h-[44px] orb:min-w-[44px] orb:rounded-[12px] orb:p-1 orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-0.5 orb:transition-colors orb:cursor-pointer",
                    isSelected
                      ? "orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:font-semibold"
                      : isToday
                        ? "orb:border orb:border-[var(--accent-ink)] orb:text-[var(--accent-ink)] orb:font-semibold orb:hover:bg-[var(--accent-soft)]"
                        : "orb:bg-[var(--input)] orb:text-[var(--text)] orb:hover:bg-[var(--raised)]",
                  )}
                >
                  <span className="orb:text-[13px] orb:leading-[16px] tabular-nums">{dayNum}</span>
                  {dayEvents.length > 0 && (
                    <span
                      className={cn(
                        "orb:w-1.5 orb:h-1.5 orb:rounded-full",
                        isSelected ? "orb:bg-[var(--on-accent)]" : "orb:bg-[var(--accent-ink)]",
                      )}
                    />
                  )}
                </button>
              );
            })}
        </div>
        ) : (
        <div className="orb:grid orb:grid-cols-7 orb:gap-1 orb:text-center">
          {WEEKDAYS_RU.map((wd) => (
            <span
              key={wd}
              className="orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--secondary)] orb:py-1"
            >
              {wd}
            </span>
          ))}
          {cells.map(({ date, inMonth }) => {
            const dayEvents = eventsByDate.get(date) ?? [];
            const isSelected = selectedDate === date;
            const isToday = todayDate === date;
            const dayNum = Number(date.slice(8, 10));
            const label =
              dayEvents.length > 0
                ? `${formatDateFull(date, locale)}, событий: ${dayEvents.length}`
                : formatDateFull(date, locale);

            return (
              <button
                key={date}
                type="button"
                aria-label={label}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                onClick={() => {
                  onSelectDate(date);
                  if (!inMonth) onMonthChange(date.slice(0, 7));
                }}
                className={cn(
                  "orb:min-h-[44px] orb:sm:min-h-[48px] orb:rounded-[12px] orb:p-1 orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-1 orb:transition-colors orb:cursor-pointer",
                  isSelected
                    ? "orb:bg-[var(--accent-solid)] orb:text-[var(--on-accent)] orb:font-semibold"
                    : isToday
                      ? "orb:border orb:border-[var(--accent-ink)] orb:text-[var(--accent-ink)] orb:font-semibold orb:hover:bg-[var(--accent-soft)]"
                      : inMonth
                        ? "orb:text-[var(--text)] orb:hover:bg-[var(--input)]"
                        : "orb:text-[var(--muted)] orb:opacity-55 orb:hover:bg-[var(--input)]",
                )}
              >
                <span className="orb:text-[13px] orb:leading-[16px] tabular-nums">{dayNum}</span>
                {dayEvents.length > 0 && (
                  <span className="orb:inline-flex orb:items-center orb:gap-0.5">
                    <span
                      className={cn(
                        "orb:w-1.5 orb:h-1.5 orb:rounded-full",
                        isSelected ? "orb:bg-[var(--on-accent)]" : "orb:bg-[var(--accent-ink)]",
                      )}
                    />
                    {dayEvents.length > 1 && (
                      <span className="orb:text-[10px] orb:leading-[10px] orb:font-medium tabular-nums">
                        +{dayEvents.length - 1}
                      </span>
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        )}
        </div>
      </Card>

      <div className="orb:space-y-3">
        <div className="orb:flex orb:items-center orb:justify-between orb:px-1">
          <h3 className="orb:text-[15px] orb:leading-[20px] orb:font-semibold orb:text-[var(--heading)]">
            {formatDateFull(selectedDate, locale)}
          </h3>
          <span className="orb:text-[12px] orb:text-[var(--secondary)] tabular-nums">
            {selectedDayEvents.length}
          </span>
        </div>
        <AgendaList
          events={selectedDayEvents}
          timeZone={timeZone}
          todayDate={todayDate}
          locale={locale}
          state={
            state === "loading"
              ? "loading"
              : state === "error" && !hasCachedData
                ? "error"
                : "ready"
          }
          onRetry={onRetry}
          groupByPeriod={false}
          emptyTitle="На этот день событий нет"
          emptyDescription="Выберите другую дату или добавьте новое событие."
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
}
