import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface PageContainerProps {
  toolbar?: ReactNode;
  children: ReactNode;
  contentWidth?: "full" | "reading";
  className?: string;
}

export function PageContainer({
  toolbar,
  children,
  contentWidth = "full",
  className,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "orb:flex orb:flex-col orb:gap-[var(--toolbar-content-gap)] orb:min-w-0",
        contentWidth === "reading" ? "orb:max-w-[880px] orb:w-full" : "orb:w-full",
        className,
      )}
    >
      {toolbar}
      <div className="orb:flex orb:flex-col orb:gap-[var(--section-gap)] orb:min-w-0">{children}</div>
    </div>
  );
}
