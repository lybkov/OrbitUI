import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Checkbox } from "./Checkbox";
import { Chip } from "./Chip";
import { Popover } from "./Popover";
import { SelectOption, SelectVariant } from "./Select";

export interface MultiSelectProps {
  variant?: SelectVariant;
  loading?: boolean;
  options: readonly SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function MultiSelect({
  variant = "field",
  loading = false,
  options,
  value,
  onChange,
  label,
  placeholder = "Выберите значения...",
  searchable = true,
  disabled = false,
  error,
  className,
}: MultiSelectProps) {
  const unavailable = disabled || loading;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedSet = useMemo(() => new Set(value), [value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  const toggleOption = (optVal: string) => {
    if (selectedSet.has(optVal)) {
      onChange(value.filter((v) => v !== optVal));
    } else {
      onChange([...value, optVal]);
    }
  };

  const selectedOptions = options.filter((o) => selectedSet.has(o.value));

  return (
    <div className={cn("orb:space-y-1.5 orb:max-w-full", variant !== "field" && "orb:w-fit", className)}>
      {label && (
        <span className="orb:block orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--secondary)]">
          {label}
        </span>
      )}
      <Popover
        open={open && !disabled && !loading}
        onOpenChange={setOpen}
        align="start"
        className="orb:w-[min(300px,calc(100vw-24px))] orb:p-2"
        trigger={
          <div
            role="button"
            tabIndex={unavailable ? -1 : 0}
            aria-disabled={unavailable}
            aria-busy={loading || undefined}
            aria-label={label || placeholder}
            onKeyDown={event => { if (!unavailable && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOpen(v => !v); } }}
            aria-expanded={open}
            className={cn(
              "orb:w-full orb:min-h-[var(--input-h)] orb:px-3 orb:py-1.5 orb:rounded-[12px] orb:bg-[var(--input)] orb:border orb:text-left orb:flex orb:items-center orb:justify-between orb:gap-2 orb:transition-colors orb:cursor-pointer",
              "orb:min-h-[44px] orb:md:min-h-[var(--input-h)] orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)]",
              error ? "orb:border-[var(--danger)]" : "orb:border-[var(--border)] orb:hover:border-[var(--secondary)]/50",
              unavailable && "orb:opacity-55 orb:cursor-not-allowed orb:pointer-events-none",
            )}
          >
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-1.5 orb:min-w-0 orb:flex-1">
              {selectedOptions.length === 0 ? (
                <span className="orb:text-[14px] orb:text-[var(--muted)] orb:truncate">{placeholder}</span>
              ) : (
                selectedOptions.map((opt) => (
                  <Chip
                    key={opt.value}
                    onRemove={() => toggleOption(opt.value)}
                    removeLabel={`Убрать ${opt.label}`}
                  >
                    {opt.label}
                  </Chip>
                ))
              )}
            </div>
            <ChevronDown className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </div>
        }
      >
        <div className="orb:space-y-2">
          {searchable && (
            <div className="orb:flex orb:items-center orb:gap-2 orb:px-2.5 orb:h-9 orb:rounded-[10px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)]">
              <Search className="orb:w-3.5 orb:h-3.5 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Фильтр..."
                className="orb:flex-1 orb:min-w-0 orb:bg-transparent orb:text-[13px] orb:text-[var(--text)] orb:placeholder:text-[var(--muted)] orb:outline-none"
              />
            </div>
          )}
          <div className="orb:max-h-[220px] orb:overflow-y-auto orb-scrollbar orb:space-y-0.5">
            {filtered.length === 0 ? (
              <p className="orb:px-2 orb:py-3 orb:text-center orb:text-[12px] orb:text-[var(--muted)]">Ничего не найдено</p>
            ) : (
              filtered.map((opt, index) => (
                <div
                  key={opt.value}
                  className={cn("orb:min-h-[44px] orb:md:min-h-0 orb:flex orb:flex-col orb:justify-center orb:px-2 orb:py-2 orb:rounded-[10px] orb:hover:bg-[var(--input)] orb:transition-colors", selectedSet.has(opt.value) && "orb:bg-[var(--accent-soft)]")}
                >
                  {opt.group && opt.group !== filtered[index - 1]?.group && <p className="orb:text-xs orb:text-[var(--muted)]">{opt.group}</p>}
                  {opt.icon && <span aria-hidden="true">{opt.icon}</span>}
                  <Checkbox
                    checked={selectedSet.has(opt.value)}
                    disabled={opt.disabled}
                    onCheckedChange={() => toggleOption(opt.value)}
                    label={opt.label}
                  />
                  {opt.description && <p className="orb:text-xs orb:text-[var(--secondary)]">{opt.description}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </Popover>
      {error && <p className="orb:text-[12px] orb:text-[var(--danger)]">{error}</p>}
    </div>
  );
}
