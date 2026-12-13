import { ArrowLeft } from "lucide-react";
import { Button } from "./Button";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface PageHeadingProps {
  onBack?: () => void;
  backLabel?: string;
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeading({
  onBack,
  backLabel = "Назад",
  title,
  eyebrow,
  description,
  actions,
  className,
}: PageHeadingProps) {
  return (
    <header className={cn("orb:flex orb:flex-wrap orb:items-start orb:justify-between orb:gap-4", className)}>
      <div className="orb:min-w-0 orb:flex orb:items-start orb:gap-2">
        {onBack && <Button variant="ghost" aria-label={backLabel} title={backLabel} onClick={onBack}><ArrowLeft aria-hidden="true" /></Button>}
        <div className="orb:min-w-0">
        {eyebrow && (
          <p className="orb:text-[12px] orb:leading-[18px] orb:md:text-[13px] orb:md:leading-[18px] orb:font-medium orb:text-[var(--muted)] orb:mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="orb:text-[24px] orb:leading-[29px] orb:md:text-[32px] orb:md:leading-[39px] orb:font-[650] orb:tracking-tight orb:text-[var(--text)]">
          {title}
        </h1>
        {description && (
          <p className="orb:mt-1 orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)]">
            {description}
          </p>
        )}
        </div>
      </div>
      {actions && <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">{actions}</div>}
    </header>
  );
}
