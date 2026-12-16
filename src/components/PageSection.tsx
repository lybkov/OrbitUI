import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { PageLoader } from "./FluidLoader";
import { ErrorState } from "./States";

export interface PageSectionProps {
  title?: ReactNode;
  description?: string;
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  children?: ReactNode;
  className?: string;
}

export function PageSection({
  title,
  description,
  actions,
  loading = false,
  error = null,
  onRetry,
  children,
  className,
}: PageSectionProps) {
  return (
    <section className={cn("orb:flex orb:flex-col orb:gap-[var(--gap)] orb:min-w-0", className)}>
      {(title || description || actions) && (
        <div className="orb:flex orb:flex-wrap orb:items-start orb:justify-between orb:gap-3 orb:min-w-0">
          <div className="orb:min-w-0 orb:flex-1">
            {title && (
              <h2 className="orb:m-0 orb:text-[20px] orb:leading-[26px] orb:font-semibold orb:tracking-[-0.01em] orb:text-[var(--heading)] orb:break-words">
                {title}
              </h2>
            )}
            {description && (
              <p className="orb:mt-1 orb:mb-0 orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)]">
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}
      {loading ? (
        <div className="orb:min-h-[160px] orb:flex orb:items-center orb:justify-center">
          <PageLoader />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : (
        children
      )}
    </section>
  );
}
