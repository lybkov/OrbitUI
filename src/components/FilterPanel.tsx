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
  showArrow?: boolean;
  className?: string;
}

export function FilterPanel({
  activeCount,
  chips = [],
  onReset,
  onApply,
  children,
  title = "Фильтры",
  showArrow = true,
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
      <ListFilter className="orb:w-4 orb:h-4 orb:shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>Фильтры</span>
      {activeCount > 0 && (
        <span className="orb:min-w-[18px] orb:h-[18px] orb:px-1 orb:rounded-full orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:text-[11px] orb:leading-none orb:font-semibold orb:inline-flex orb:items-center orb:justify-center tabular-nums">
          {activeCount}
        </span>
      )}
    </>
  );

  const filterBody = (
    <div className="orb:space-y-4">
      {children}
      {(onReset || onApply) && (
        <div className="orb:pt-3 orb:border-t orb:border-[var(--divider)] orb:flex orb:items-center orb:justify-end orb:gap-2">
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
          showArrow={showArrow}
          trigger={
            <Button variant="secondary" className={className}>
              {triggerLabel}
            </Button>
          }
          className="orb:w-[360px]"
        >
          {filterBody}
        </Popover>
      )}

      {chips.length > 0 && (
        <div className={cn("orb:w-full orb:basis-full orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:pt-1")}>
          {chips.map((chip) => (
            <Chip key={chip.id} onRemove={chip.onRemove}>
              {chip.label}
            </Chip>
          ))}
          {chips.length > 1 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="orb:text-[12px] orb:leading-[18px] orb:font-medium orb:text-[var(--accent-ink)] orb:hover:underline orb:cursor-pointer orb:px-1"
            >
              Сбросить всё
            </button>
          )}
        </div>
      )}
    </>
  );
}
