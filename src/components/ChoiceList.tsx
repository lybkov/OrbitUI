import { ChevronRight } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface ChoiceOption {
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ChoiceListProps {
  options: readonly ChoiceOption[];
  /** Called immediately when a row is activated. Selecting never confirms or submits anything by itself. */
  onSelect: (id: string) => void;
  "aria-label"?: string;
  className?: string;
}

export interface ChoiceItemProps extends Omit<ChoiceOption, "id"> {
  onSelect: () => void;
}

/** One compact interactive row: icon, title, description and a chevron. Minimum 56 px tall, 44 px+ touch target. */
export function ChoiceItem({ title, description, icon, disabled, onSelect }: ChoiceItemProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className="orb:w-full orb:min-h-[56px] orb:px-3 orb:py-2 orb:rounded-[14px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:flex orb:items-center orb:gap-3 orb:text-left orb:cursor-pointer orb:transition-colors orb:duration-[120ms] orb:hover:border-[var(--accent-ink)] orb:focus-visible:outline-2 orb:focus-visible:outline-[var(--accent-ink)] orb:disabled:opacity-50 orb:disabled:cursor-not-allowed"
    >
      {icon && (
        <span aria-hidden="true" className="orb:shrink-0 orb:w-9 orb:h-9 orb:rounded-[10px] orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:inline-flex orb:items-center orb:justify-center">
          {icon}
        </span>
      )}
      <span className="orb:min-w-0 orb:flex-1">
        <span className="orb:block orb:text-[15px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)] orb:break-words">{title}</span>
        {description && (
          <span className="orb:block orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)] orb:break-words">{description}</span>
        )}
      </span>
      <ChevronRight className="orb:w-4 orb:h-4 orb:shrink-0 orb:text-[var(--muted)]" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

/** Generic scenario chooser for wizards, imports, setup methods and object creation. */
export function ChoiceList({ options, onSelect, className, "aria-label": ariaLabel }: ChoiceListProps) {
  return (
    <div role="group" aria-label={ariaLabel} className={cn("orb:flex orb:flex-col orb:gap-2", className)}>
      {options.map((option) => (
        <ChoiceItem key={option.id} title={option.title} description={option.description} icon={option.icon} disabled={option.disabled} onSelect={() => onSelect(option.id)} />
      ))}
    </div>
  );
}
