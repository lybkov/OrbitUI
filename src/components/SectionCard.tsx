import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Card, CardDensity, CardRadius, CardSurface } from "./Card";
import { InlineLoader } from "./FluidLoader";
import { ErrorState } from "./States";

export interface SectionCardProps {
  title?: ReactNode;
  description?: string;
  icon?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  density?: CardDensity;
  radius?: CardRadius;
  surface?: CardSurface;
  flat?: boolean;
  children?: ReactNode;
  className?: string;
}

export function SectionCard({
  title,
  description,
  icon,
  status,
  actions,
  footer,
  loading = false,
  error = null,
  onRetry,
  density,
  radius = "md",
  surface = "default",
  flat = false,
  children,
  className,
}: SectionCardProps) {
  const hasHeader = Boolean(title || description || icon || status || actions);

  return (
    <Card
      density={density}
      radius={radius}
      surface={surface}
      flat={flat}
      className={cn("orb:flex orb:flex-col orb:gap-4 orb:h-full", className)}
    >
      {hasHeader && (
        <div className="orb:flex orb:flex-col orb:min-[480px]:flex-row orb:min-[480px]:flex-wrap orb:min-[480px]:items-start orb:min-[480px]:justify-between orb:gap-3 orb:min-w-0">
          <div className="orb:flex orb:items-start orb:gap-3 orb:min-w-0 orb:flex-1">
            {icon && <div className="orb:shrink-0 orb:mt-0.5">{icon}</div>}
            <div className="orb:min-w-0 orb:flex-1">
              {title && (
                <h3 className="orb:m-0 orb:text-[16px] orb:leading-[22px] orb:font-semibold orb:text-[var(--heading)] orb:break-words">
                  {title}
                </h3>
              )}
              {description && (
                <p className="orb:mt-0.5 orb:mb-0 orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)] orb:break-words">
                  {description}
                </p>
              )}
            </div>
          </div>
          {(status || actions) && (
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">
              {status && <div className="orb:shrink-0 orb:inline-flex">{status}</div>}
              {actions}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="orb:min-h-[88px] orb:flex orb:items-center orb:justify-center">
          <InlineLoader size={24} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : (
        <div className="orb:flex orb:flex-col orb:gap-3 orb:min-w-0 orb:flex-1">{children}</div>
      )}

      {footer && (
        <footer className="orb:pt-3 orb:border-t orb:border-[var(--divider)] orb:flex orb:flex-wrap orb:items-center orb:justify-end orb:gap-2 orb:mt-auto">
          {footer}
        </footer>
      )}
    </Card>
  );
}
