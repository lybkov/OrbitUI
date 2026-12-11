import { ListFilter } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { BottomSheet } from "./Modal";
import { Popover } from "./Popover";

export interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface FilterPanelProps {
  activeCount: number;
  chips?: ActiveFilterChip[];
  onReset?: () => void;
  onApply?: () => void;
  children: ReactNode;
  title?: string;
  className?: string;
}

export function FilterPanel({
  activeCount,
  chips = [],
  onReset,
  onApply,
  children,
  title = "Фильтры",
  className,
}: FilterPanelProps) {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767px)").matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const triggerLabel = (
    <>
      <ListFilter className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>Фильтры</span>
      {activeCount > 0 && (
        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] text-[11px] leading-none font-semibold inline-flex items-center justify-center tabular-nums">
          {activeCount}
        </span>
      )}
    </>
  );

  const filterBody = (
    <div className="space-y-4">
      {children}
      {(onReset || onApply) && (
        <div className="pt-3 border-t border-[var(--divider)] flex items-center justify-end gap-2">
          {onReset && (
            <Button
              variant="ghost"
              onClick={() => {
                onReset();
                setDesktopOpen(false);
                setMobileOpen(false);
              }}
            >
              Сбросить
            </Button>
          )}
          {onApply && (
            <Button
              variant="primary"
              onClick={() => {
                onApply();
                setDesktopOpen(false);
                setMobileOpen(false);
              }}
            >
              Применить
            </Button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {isMobile ? (
        <>
          <Button
            variant="secondary"
            className={className}
            aria-expanded={mobileOpen}
            aria-haspopup="dialog"
            onClick={() => setMobileOpen(true)}
          >
            {triggerLabel}
          </Button>
          <BottomSheet open={mobileOpen} onOpenChange={setMobileOpen} title={title}>
            {filterBody}
          </BottomSheet>
        </>
      ) : (
        <Popover
          open={desktopOpen}
          onOpenChange={setDesktopOpen}
          align="start"
          trigger={
            <Button variant="secondary" className={className}>
              {triggerLabel}
            </Button>
          }
          className="w-[360px]"
        >
          {filterBody}
        </Popover>
      )}

      {chips.length > 0 && (
        <div className={cn("w-full basis-full flex flex-wrap items-center gap-2 pt-1")}>
          {chips.map((chip) => (
            <Chip key={chip.id} onRemove={chip.onRemove}>
              {chip.label}
            </Chip>
          ))}
          {chips.length > 1 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="text-[12px] leading-[18px] font-medium text-[var(--accent-ink)] hover:underline cursor-pointer px-1"
            >
              Сбросить всё
            </button>
          )}
        </div>
      )}
    </>
  );
}
