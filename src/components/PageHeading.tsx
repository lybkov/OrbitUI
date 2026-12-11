import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface PageHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeading({
  title,
  eyebrow,
  description,
  actions,
  className,
}: PageHeadingProps) {
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[12px] leading-[18px] md:text-[13px] md:leading-[18px] font-medium text-[var(--muted)] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[24px] leading-[29px] md:text-[32px] md:leading-[39px] font-[650] tracking-tight text-[var(--text)]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[14px] leading-[20px] text-[var(--secondary)]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}
