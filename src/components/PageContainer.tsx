import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { PageLoader } from "./FluidLoader";
import { ErrorState } from "./States";

export interface PageContainerProps {
  heading?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  contentWidth?: "full" | "reading";
  padded?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

export function PageContainer({
  heading,
  toolbar,
  children,
  contentWidth = "full",
  padded = false,
  loading = false,
  error = null,
  onRetry,
  className,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "orb:flex orb:flex-col orb:gap-[var(--section-gap)] orb:min-w-0",
        contentWidth === "reading" ? "orb:max-w-[880px] orb:w-full" : "orb:w-full",
        padded && "orb:px-[var(--page-padding-inline)] orb:py-[var(--page-padding-top)]",
        className,
      )}
    >
      {loading ? (
        <div className="orb:flex-1 orb:min-h-[240px] orb:flex orb:items-center orb:justify-center">
          <PageLoader />
        </div>
      ) : (
        <>
          {heading}
          {toolbar}
          {error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : (
            <div className="orb:flex orb:flex-col orb:gap-[var(--section-gap)] orb:min-w-0">{children}</div>
          )}
        </>
      )}
    </div>
  );
}
