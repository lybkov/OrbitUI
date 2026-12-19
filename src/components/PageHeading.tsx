import { PageTitleContext } from "../lib/navigation";
import { ArrowLeft } from "lucide-react";
import { ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import { BreadcrumbItem, Breadcrumbs } from "./Breadcrumbs";
import { Button } from "./Button";

export interface PageHeadingProps {
  onBack?: () => void;
  backLabel?: string;
  breadcrumbs?: BreadcrumbItem[];
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  divider?: boolean;
  headingLevel?: 1 | 2;
  className?: string;
}

export function PageHeading({
  onBack,
  backLabel = "Назад",
  breadcrumbs,
  title,
  eyebrow,
  description,
  actions,
  divider = true,
  headingLevel = 1,
  className,
}: PageHeadingProps) {
  const headerTitle = useContext(PageTitleContext);
  const HeadingTag = headingLevel === 2 ? "h2" : "h1";
  return (
    <header
      className={cn(
        "orb:flex orb:flex-col orb:gap-3 orb:min-w-0",
        divider && "orb:pb-4 orb:border-b orb:border-[var(--divider)]",
        className,
      )}
    >
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div className="orb:flex orb:flex-wrap orb:items-start orb:justify-between orb:gap-4 orb:min-w-0">
        <div className="orb:min-w-0 orb:flex orb:items-start orb:gap-2">
          {onBack && (
            <Button variant="ghost" aria-label={backLabel} title={backLabel} onClick={onBack}>
              <ArrowLeft aria-hidden="true" />
            </Button>
          )}
          <div className="orb:min-w-0">
            {eyebrow && (
              <p className="orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--muted)] orb:mb-1">
                {eyebrow}
              </p>
            )}
            {headerTitle !== title && <HeadingTag className="orb:m-0 orb:text-[28px] orb:leading-[34px] orb:font-semibold orb:tracking-[-0.02em] orb:text-[var(--heading)] orb:break-words">
              {title}
            </HeadingTag>}
            {description && (
              <p className="orb:mt-1 orb:mb-0 orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)]">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
