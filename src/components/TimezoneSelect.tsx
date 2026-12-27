import { Check, ChevronDown, Globe } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Popover } from "./Popover";
import { SearchInput } from "./SearchInput";

export interface TimezoneOption {
  id: string;
  city: string;
  offset: string;
  searchText: string;
}

export interface TimezoneSelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
}

const CITY_RU_ALIASES: Readonly<Record<string, string>> = {
  Moscow: "Москва",
  Yekaterinburg: "Екатеринбург",
  Novosibirsk: "Новосибирск",
  Vladivostok: "Владивосток",
  Kaliningrad: "Калининград",
  Samara: "Самара",
  Omsk: "Омск",
  Krasnoyarsk: "Красноярск",
  Irkutsk: "Иркутск",
  Yakutsk: "Якутск",
  Magadan: "Магадан",
  Kamchatka: "Камчатка",
  London: "Лондон",
  Berlin: "Берлин",
  Paris: "Париж",
  Madrid: "Мадрид",
  Rome: "Рим",
  Amsterdam: "Амстердам",
  Warsaw: "Варшава",
  Istanbul: "Стамбул",
  Dubai: "Дубай",
  Tokyo: "Токио",
  Seoul: "Сеул",
  Shanghai: "Шанхай",
  Hong_Kong: "Гонконг",
  Singapore: "Сингапур",
  Sydney: "Сидней",
  New_York: "Нью-Йорк",
  Chicago: "Чикаго",
  Denver: "Денвер",
  Los_Angeles: "Лос-Анджелес",
  Toronto: "Торонто",
  Almaty: "Алматы",
  Tashkent: "Ташкент",
  Minsk: "Минск",
  Kyiv: "Киев",
  Tbilisi: "Тбилиси",
  Yerevan: "Ереван",
  Baku: "Баку",
};

const FALLBACK_TIMEZONES = [
  "UTC",
  "Europe/Kaliningrad",
  "Europe/Moscow",
  "Europe/Samara",
  "Asia/Yekaterinburg",
  "Asia/Omsk",
  "Asia/Krasnoyarsk",
  "Asia/Irkutsk",
  "Asia/Yakutsk",
  "Asia/Vladivostok",
  "Asia/Magadan",
  "Asia/Kamchatka",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Istanbul",
  "Asia/Dubai",
  "Asia/Almaty",
  "Asia/Tashkent",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Australia/Sydney",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
];

function formatUtcOffset(timeZone: string, refDate: Date): string {
  if (timeZone === "UTC" || timeZone === "Etc/UTC") return "UTC+00:00";
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(refDate);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    const match = tzPart.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);
    if (!match) return tzPart === "GMT" ? "UTC+00:00" : "UTC";
    const sign = match[1];
    const hh = match[2]!.padStart(2, "0");
    const mm = (match[3] ?? "00").padStart(2, "0");
    return `UTC${sign}${hh}:${mm}`;
  } catch {
    return "UTC";
  }
}

function buildTimezoneOption(id: string, refDate: Date): TimezoneOption {
  const rawCity = id.includes("/") ? id.split("/").pop() ?? id : id;
  const cityEn = rawCity.replace(/_/g, " ");
  const cityRu = CITY_RU_ALIASES[rawCity];
  const city = cityRu ? `${cityRu} (${cityEn})` : cityEn;
  const offset = formatUtcOffset(id, refDate);
  const compactOffset = offset.replace(":00", "").replace("UTC+0", "UTC+").replace("UTC-0", "UTC-");
  return {
    id,
    city,
    offset,
    searchText: `${id} ${cityEn} ${cityRu ?? ""} ${offset} ${compactOffset}`.toLowerCase(),
  };
}

function getAllTimezoneIds(currentValue: string): string[] {
  let supported: string[] = [];
  try {
    const intlAny = Intl as unknown as { supportedValuesOf?: (key: string) => string[] };
    if (typeof intlAny.supportedValuesOf === "function") {
      supported = intlAny.supportedValuesOf("timeZone");
    }
  } catch {
    supported = [];
  }
  const base = supported.length > 0 ? supported : FALLBACK_TIMEZONES;
  const set = new Set<string>(["UTC", ...base]);
  if (currentValue) set.add(currentValue);
  return Array.from(set);
}

/**
 * Compact searchable dropdown for selecting an IANA timezone by city, identifier, or UTC offset.
 */
export function TimezoneSelect({
  id,
  value,
  onValueChange,
  disabled = false,
  error,
  placeholder = "Выберите часовой пояс",
  "aria-label": ariaLabel = "Часовой пояс",
  className,
}: TimezoneSelectProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const errorId = `${controlId}-error`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const options = useMemo(() => {
    const now = new Date();
    return getAllTimezoneIds(value).map((tz) => buildTimezoneOption(tz, now));
  }, [value]);

  const selected = useMemo(
    () => options.find((opt) => opt.id === value) ?? buildTimezoneOption(value || "UTC", new Date()),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 80);
    return options.filter((opt) => opt.searchText.includes(q)).slice(0, 80);
  }, [options, query]);

  return (
    <div className={cn("orb:flex orb:flex-col orb:gap-1", className)}>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          if (disabled) return;
          setOpen(nextOpen);
          if (!nextOpen) setQuery("");
        }}
        align="end"
        trigger={
          <button
            id={controlId}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabel}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            disabled={disabled}
            className={cn(
              "orb:max-w-full orb:min-w-0 orb:min-h-[44px] orb:md:min-h-[var(--button-h)] orb:rounded-[12px] orb:border orb:bg-[var(--input)] orb:pl-3.5 orb:pr-3 orb:py-1 orb:text-[14px] orb:leading-[20px] orb:text-[var(--text)] orb:flex orb:items-center orb:justify-between orb:gap-2 orb:text-left orb:outline-none orb:transition-colors orb:duration-[120ms] orb:cursor-pointer orb:disabled:opacity-55 orb:disabled:cursor-not-allowed",
              error
                ? "orb:border-[var(--danger)]"
                : "orb:border-[var(--border)] orb:focus-visible:ring-2 orb:focus-visible:ring-[var(--accent-ink)]",
            )}
          >
            <Globe className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
            <span className="orb:truncate orb:flex-1">
              {value ? `${selected.city} (${selected.offset})` : placeholder}
            </span>
            <ChevronDown className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
          </button>
        }
      >
        <div className="orb:w-[min(340px,calc(100vw-32px))] orb:space-y-2">
          <SearchInput
            value={query}
            onChange={(val) => setQuery(val)}
            placeholder="Поиск по городу, IANA или UTC..."
            aria-label="Поиск часового пояса"
            autoFocus
            onClear={() => setQuery("")}
          />
          <div
            role="listbox"
            aria-label={ariaLabel}
            className="orb:max-h-[260px] orb:overflow-y-auto orb-scrollbar orb:space-y-0.5"
          >
            {filtered.length === 0 ? (
              <div className="orb:px-3 orb:py-4 orb:text-center orb:text-[13px] orb:text-[var(--muted)]">
                Ничего не найдено
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.id === value;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onValueChange(opt.id);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "orb:w-full orb:flex orb:items-center orb:gap-2 orb:min-h-[44px] orb:md:min-h-[36px] orb:px-2.5 orb:py-1.5 orb:rounded-[10px] orb:text-left orb:text-[13px] orb:transition-colors orb:cursor-pointer",
                      isSelected
                        ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:font-medium"
                        : "orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
                    )}
                  >
                    <Check
                      className={cn("orb:w-4 orb:h-4 orb:shrink-0", isSelected ? "orb:opacity-100" : "orb:opacity-0")}
                      aria-hidden="true"
                    />
                    <span className="orb:flex-1 orb:min-w-0 orb:truncate">
                      <span className="orb:block orb:truncate">{opt.city}</span>
                      <span className="orb:block orb:text-[11px] orb:text-[var(--muted)] orb:truncate">
                        {opt.id}
                      </span>
                    </span>
                    <span className="orb:text-[11px] orb:font-mono orb:text-[var(--secondary)] orb:shrink-0 tabular-nums">
                      {opt.offset}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Popover>
      {error && (
        <p id={errorId} role="alert" className="orb:text-[12px] orb:leading-[18px] orb:text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
