import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "../lib/cn";
import { Checkbox } from "./Checkbox";
import { Chip } from "./Chip";
import { Popover } from "./Popover";
import { SelectOption } from "./Select";

export interface MultiSelectProps {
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
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <span className="block text-[13px] leading-[18px] font-medium text-[var(--secondary)]">
          {label}
        </span>
      )}
      <Popover
        open={open && !disabled}
        onOpenChange={setOpen}
        align="start"
        className="w-[min(300px,calc(100vw-24px))] p-2"
        trigger={
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            aria-expanded={open}
            className={cn(
              "w-full min-h-[var(--input-h)] px-3 py-1.5 rounded-[12px] bg-[var(--input)] border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer",
              error ? "border-[var(--danger)]" : "border-[var(--border)] hover:border-[var(--secondary)]/50",
              disabled && "opacity-55 cursor-not-allowed pointer-events-none",
            )}
          >
            <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
              {selectedOptions.length === 0 ? (
                <span className="text-[14px] text-[var(--muted)] truncate">{placeholder}</span>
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
            <ChevronDown className="w-4 h-4 text-[var(--muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </div>
        }
      >
        <div className="space-y-2">
          {searchable && (
            <div className="flex items-center gap-2 px-2.5 h-9 rounded-[10px] bg-[var(--input)] border border-[var(--border)]">
              <Search className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Фильтр..."
                className="flex-1 min-w-0 bg-transparent text-[13px] text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
              />
            </div>
          )}
          <div className="max-h-[220px] overflow-y-auto orb-scrollbar space-y-0.5">
            {filtered.length === 0 ? (
              <p className="px-2 py-3 text-center text-[12px] text-[var(--muted)]">Ничего не найдено</p>
            ) : (
              filtered.map((opt) => (
                <div
                  key={opt.value}
                  className="px-2 py-1 rounded-[10px] hover:bg-[var(--input)] transition-colors"
                >
                  <Checkbox
                    checked={selectedSet.has(opt.value)}
                    disabled={opt.disabled}
                    onCheckedChange={() => toggleOption(opt.value)}
                    label={opt.label}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </Popover>
      {error && <p className="text-[12px] text-[var(--danger)]">{error}</p>}
    </div>
  );
}
