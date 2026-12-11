import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface CardHeaderProps {
  title: ReactNode;
  description?: string;
  icon?: ReactNode;
  end?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

export function CardHeader({
  title,
  description,
  icon,
  end,
  headingLevel = 2,
  className,
}: CardHeaderProps) {
  const Heading = headingLevel === 3 ? "h3" : headingLevel === 4 ? "h4" : "h2";

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:flex-wrap sm:items-start sm:justify-between gap-3 min-w-0",
        className,
      )}
    >
      <div className="flex items-start gap-[var(--toolbar-group-gap)] min-w-0 sm:min-w-[min(200px,100%)] flex-1">
        {icon && <div className="shrink-0 mt-0.5">{icon}</div>}
        <div className="min-w-0 flex-1">
          <Heading className="text-[18px] leading-[25px] font-semibold text-[var(--text)] break-words [overflow-wrap:anywhere]">
            {title}
          </Heading>
          {description && (
            <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--muted)] break-words [overflow-wrap:anywhere]">
              {description}
            </p>
          )}
        </div>
      </div>
      {end && (
        <div className="flex flex-wrap items-center gap-2 max-w-full sm:shrink-0">
          {end}
        </div>
      )}
    </div>
  );
}
