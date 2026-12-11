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
        className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", className)}
      >
        {Array.from({ length: rows }).map((_, i) => (
          <Card key={i} className="space-y-3">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="w-10 h-10 rounded-[12px]" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/3" />
                <SkeletonBlock className="h-3 w-1/2" />
              </div>
            </div>
            <SkeletonBlock className="h-10 w-full" />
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
        className={cn("space-y-3", className)}
      >
        <div className="flex items-center justify-between gap-3">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-9 w-28 rounded-full" />
        </div>
        <SkeletonBlock className="h-10 w-full" />
        <div className="space-y-2">
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonBlock key={i} className="h-11 w-full" />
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
        className={cn("space-y-2.5", className)}
      >
        {Array.from({ length: rows }).map((_, i) => (
          <Card key={i} className="p-4 flex items-center gap-3.5">
            <SkeletonBlock className="w-9 h-9 rounded-[10px]" />
            <div className="flex-1 space-y-1.5">
              <SkeletonBlock className="h-4 w-1/3" />
              <SkeletonBlock className="h-3 w-2/3" />
            </div>
            <SkeletonBlock className="h-6 w-16 rounded-full" />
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
        className={cn("space-y-4 max-w-[680px]", className)}
      >
        <SkeletonBlock className="h-5 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-[42px] w-full rounded-[12px]" />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <SkeletonBlock className="h-10 w-24 rounded-full" />
          <SkeletonBlock className="h-10 w-28 rounded-full" />
        </div>
      </Card>
    );
  }

  return (
    <div aria-busy="true" aria-label="Загрузка сетки" className={className}>
      <BentoGrid>
        {Array.from({ length: 4 }).map((_, i) => (
          <BentoCell key={`kpi-${i}`} span={3}>
            <Card className="w-full space-y-3">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-8 w-20" />
              <SkeletonBlock className="h-3 w-16" />
            </Card>
          </BentoCell>
        ))}
        <BentoCell span={8}>
          <Card className="w-full space-y-4">
            <SkeletonBlock className="h-5 w-44" />
            <SkeletonBlock className="h-[200px] w-full rounded-[16px]" />
          </Card>
        </BentoCell>
        <BentoCell span={4}>
          <Card className="w-full space-y-4">
            <SkeletonBlock className="h-5 w-32" />
            <SkeletonBlock className="h-8 w-24" />
            <SkeletonBlock className="h-3 w-full rounded-full" />
            <SkeletonBlock className="h-24 w-full" />
          </Card>
        </BentoCell>
      </BentoGrid>
    </div>
  );
}
