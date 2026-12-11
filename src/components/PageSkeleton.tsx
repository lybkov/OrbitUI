import { cn } from "../lib/cn";
import { BentoCell, BentoGrid } from "./Bento";
import { Card } from "./Card";
import { SkeletonBlock } from "./States";

export type PageSkeletonVariant = "bento" | "cards" | "table" | "list" | "form";

export interface PageSkeletonProps {
  variant?: PageSkeletonVariant;
  rows?: number;
  className?: string;
}

export function PageSkeleton({
  variant = "bento",
  rows = 4,
  className,
}: PageSkeletonProps) {
  if (variant === "cards") {
    return (
      <div
        aria-busy="true"
        aria-label="Загрузка карточек"
        className={cn("orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:lg:grid-cols-3 orb:gap-4", className)}
      >
        {Array.from({ length: rows }).map((_, i) => (
          <Card key={i} className="orb:space-y-3">
            <div className="orb:flex orb:items-center orb:gap-3">
              <SkeletonBlock className="orb:w-10 orb:h-10 orb:rounded-[12px]" />
              <div className="orb:flex-1 orb:space-y-2">
                <SkeletonBlock className="orb:h-4 orb:w-2/3" />
                <SkeletonBlock className="orb:h-3 orb:w-1/2" />
              </div>
            </div>
            <SkeletonBlock className="orb:h-10 orb:w-full" />
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "table") {
    return (
      <Card
        aria-busy="true"
        aria-label="Загрузка таблицы"
        className={cn("orb:space-y-3", className)}
      >
        <div className="orb:flex orb:items-center orb:justify-between orb:gap-3">
          <SkeletonBlock className="orb:h-5 orb:w-40" />
          <SkeletonBlock className="orb:h-9 orb:w-28 orb:rounded-full" />
        </div>
        <SkeletonBlock className="orb:h-10 orb:w-full" />
        <div className="orb:space-y-2">
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonBlock key={i} className="orb:h-11 orb:w-full" />
          ))}
        </div>
      </Card>
    );
  }

  if (variant === "list") {
    return (
      <div
        aria-busy="true"
        aria-label="Загрузка списка"
        className={cn("orb:space-y-2.5", className)}
      >
        {Array.from({ length: rows }).map((_, i) => (
          <Card key={i} className="orb:p-4 orb:flex orb:items-center orb:gap-3.5">
            <SkeletonBlock className="orb:w-9 orb:h-9 orb:rounded-[10px]" />
            <div className="orb:flex-1 orb:space-y-1.5">
              <SkeletonBlock className="orb:h-4 orb:w-1/3" />
              <SkeletonBlock className="orb:h-3 orb:w-2/3" />
            </div>
            <SkeletonBlock className="orb:h-6 orb:w-16 orb:rounded-full" />
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "form") {
    return (
      <Card
        aria-busy="true"
        aria-label="Загрузка формы"
        className={cn("orb:space-y-4 orb:max-w-[680px]", className)}
      >
        <SkeletonBlock className="orb:h-5 orb:w-48" />
        <div className="orb:grid orb:grid-cols-1 orb:md:grid-cols-2 orb:gap-4">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="orb:space-y-1.5">
              <SkeletonBlock className="orb:h-3.5 orb:w-24" />
              <SkeletonBlock className="orb:h-[42px] orb:w-full orb:rounded-[12px]" />
            </div>
          ))}
        </div>
        <div className="orb:flex orb:justify-end orb:gap-2 orb:pt-2">
          <SkeletonBlock className="orb:h-10 orb:w-24 orb:rounded-full" />
          <SkeletonBlock className="orb:h-10 orb:w-28 orb:rounded-full" />
        </div>
      </Card>
    );
  }

  return (
    <div aria-busy="true" aria-label="Загрузка сетки" className={className}>
      <BentoGrid>
        {Array.from({ length: 4 }).map((_, i) => (
          <BentoCell key={`kpi-${i}`} span={3}>
            <Card className="orb:w-full orb:space-y-3">
              <SkeletonBlock className="orb:h-3.5 orb:w-24" />
              <SkeletonBlock className="orb:h-8 orb:w-20" />
              <SkeletonBlock className="orb:h-3 orb:w-16" />
            </Card>
          </BentoCell>
        ))}
        <BentoCell span={8}>
          <Card className="orb:w-full orb:space-y-4">
            <SkeletonBlock className="orb:h-5 orb:w-44" />
            <SkeletonBlock className="orb:h-[200px] orb:w-full orb:rounded-[16px]" />
          </Card>
        </BentoCell>
        <BentoCell span={4}>
          <Card className="orb:w-full orb:space-y-4">
            <SkeletonBlock className="orb:h-5 orb:w-32" />
            <SkeletonBlock className="orb:h-8 orb:w-24" />
            <SkeletonBlock className="orb:h-3 orb:w-full orb:rounded-full" />
            <SkeletonBlock className="orb:h-24 orb:w-full" />
          </Card>
        </BentoCell>
      </BentoGrid>
    </div>
  );
}
