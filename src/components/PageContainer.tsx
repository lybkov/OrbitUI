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
        "flex flex-col gap-[var(--toolbar-content-gap)] min-w-0",
        contentWidth === "reading" ? "max-w-[880px] w-full" : "w-full",
        className,
      )}
    >
      {toolbar}
      <div className="flex flex-col gap-[var(--section-gap)] min-w-0">{children}</div>
    </div>
  );
}
