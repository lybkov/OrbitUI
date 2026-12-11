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
        "orb:flex orb:flex-col orb:sm:flex-row orb:sm:flex-wrap orb:sm:items-start orb:sm:justify-between orb:gap-3 orb:min-w-0",
        className,
      )}
    >
      <div className="orb:flex orb:items-start orb:gap-[var(--toolbar-group-gap)] orb:min-w-0 orb:sm:min-w-[min(200px,100%)] orb:flex-1">
        {icon && <div className="orb:shrink-0 orb:mt-0.5">{icon}</div>}
        <div className="orb:min-w-0 orb:flex-1">
          <Heading className="orb:text-[18px] orb:leading-[25px] orb:font-semibold orb:text-[var(--text)] orb:break-words orb:[overflow-wrap:anywhere]">
            {title}
          </Heading>
          {description && (
            <p className="orb:mt-0.5 orb:text-[13px] orb:leading-[18px] orb:text-[var(--muted)] orb:break-words orb:[overflow-wrap:anywhere]">
              {description}
            </p>
          )}
        </div>
      </div>
      {end && (
        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:max-w-full orb:sm:shrink-0">
          {end}
        </div>
      )}
    </div>
  );
}
