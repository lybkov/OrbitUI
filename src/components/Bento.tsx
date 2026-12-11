import { MouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useOptionalOrbitNavigate } from "../lib/navigation";
import { Card } from "./Card";
import { CardHeader } from "./CardHeader";
import { DateOnly } from "./DatePicker";
import { DateTile, RelativeDate } from "./EventViews";
import { ProgressBar, ProgressTone } from "./ProgressCell";
import { EmptyState, ErrorState, SkeletonBlock } from "./States";

export type BentoBreakpoint = "desktop" | "tablet" | "mobile";

export interface BentoWidgetDefinition {
  id: string;
  title: string;
  kind:
    | "metric"
    | "progress"
    | "chart"
    | "activity"
    | "calendar"
    | "status"
    | "quickActions"
    | "custom";
  spans: { desktop: number; tablet: number; mobile: 1 | 2 };
  allowedSpans?: { desktop: number[]; tablet: number[]; mobile: (1 | 2)[] };
  defaultVisible: boolean;
  required?: boolean;
}

export interface BentoPlacement {
  id: string;
  order: number;
  visible: boolean;
  span: number;
}

export interface BentoLayout {
  schemaVersion: number;
  placements: Record<BentoBreakpoint, BentoPlacement[]>;
}

export function getBentoBreakpointForWidth(width: number): {
  breakpoint: BentoBreakpoint;
  columns: 12 | 6 | 2 | 1;
} {
  if (width >= 1100) return { breakpoint: "desktop", columns: 12 };
  if (width >= 720) return { breakpoint: "tablet", columns: 6 };
  if (width >= 360) return { breakpoint: "mobile", columns: 2 };
  return { breakpoint: "mobile", columns: 1 };
}

export function clampBentoSpan(
  def: BentoWidgetDefinition,
  breakpoint: BentoBreakpoint,
  requestedSpan: number | undefined,
  maxColumns: number,
): number {
  const allowed = def.allowedSpans?.[breakpoint];
  const fallback = def.spans[breakpoint];
  let span = typeof requestedSpan === "number" && Number.isFinite(requestedSpan) ? requestedSpan : fallback;
  if (allowed && allowed.length > 0 && !(allowed as number[]).includes(span)) {
    span = fallback;
  }
  return Math.max(1, Math.min(maxColumns, span));
}

export function createDefaultBentoLayout(definitions: BentoWidgetDefinition[]): BentoLayout {
  const makeFor = (bp: BentoBreakpoint): BentoPlacement[] =>
    definitions.map((def, idx) => ({
      id: def.id,
      order: idx,
      visible: def.defaultVisible,
      span: def.spans[bp],
    }));
  return {
    schemaVersion: 1,
    placements: {
      desktop: makeFor("desktop"),
      tablet: makeFor("tablet"),
      mobile: makeFor("mobile"),
    },
  };
}

export function resolveBentoLayout(
  raw: Record<string, unknown> | null | undefined,
  definitions: BentoWidgetDefinition[],
): BentoLayout {
  const defaults = createDefaultBentoLayout(definitions);
  if (!raw || typeof raw !== "object") return defaults;

  const rawPlacements = (raw as { placements?: unknown }).placements;
  if (!rawPlacements || typeof rawPlacements !== "object") {
    return defaults;
  }

  const defMap = new Map(definitions.map((d) => [d.id, d]));
  const maxCols: Record<BentoBreakpoint, number> = { desktop: 12, tablet: 6, mobile: 2 };

  const resolveBp = (bp: BentoBreakpoint): BentoPlacement[] => {
    const list = (rawPlacements as Record<string, unknown>)[bp];
    if (!Array.isArray(list)) return defaults.placements[bp];

    const seen = new Set<string>();
    const out: BentoPlacement[] = [];
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const rec = item as Record<string, unknown>;
      const id = typeof rec.id === "string" ? rec.id : "";
      const def = defMap.get(id);
      if (!def || seen.has(id)) continue;
      seen.add(id);
      const visible = def.required ? true : typeof rec.visible === "boolean" ? rec.visible : def.defaultVisible;
      const span = clampBentoSpan(def, bp, typeof rec.span === "number" ? rec.span : undefined, maxCols[bp]);
      const order = typeof rec.order === "number" ? rec.order : out.length;
      out.push({ id, order, visible, span });
    }

    for (const def of definitions) {
      if (!seen.has(def.id)) {
        out.push({
          id: def.id,
          order: out.length,
          visible: def.defaultVisible,
          span: def.spans[bp],
        });
      }
    }

    return out
      .sort((a, b) => a.order - b.order)
      .map((item, idx) => ({ ...item, order: idx }));
  };

  return {
    schemaVersion: 1,
    placements: {
      desktop: resolveBp("desktop"),
      tablet: resolveBp("tablet"),
      mobile: resolveBp("mobile"),
    },
  };
}

export interface BentoGridProps {
  children: ReactNode;
  columns?: 12 | 6 | 2 | 1;
  onLayoutChange?: (info: { breakpoint: BentoBreakpoint; columns: 12 | 6 | 2 | 1 }) => void;
  className?: string;
}

export function BentoGrid({ children, columns: forcedColumns, onLayoutChange, className }: BentoGridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<{ breakpoint: BentoBreakpoint; columns: 12 | 6 | 2 | 1 }>({
    breakpoint: "desktop",
    columns: 12,
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const w = el.clientWidth;
      if (w <= 0) return;
      const next = getBentoBreakpointForWidth(w);
      setMeasured((prev) => {
        if (prev.breakpoint === next.breakpoint && prev.columns === next.columns) return prev;
        onLayoutChange?.(next);
        return next;
      });
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [onLayoutChange]);

  const activeColumns = forcedColumns ?? measured.columns;

  return (
    <div
      ref={ref}
      data-bento-columns={activeColumns}
      style={{ gridTemplateColumns: `repeat(${activeColumns}, minmax(0, 1fr))` }}
      className={cn("grid items-stretch gap-4 min-w-0", className)}
    >
      {children}
    </div>
  );
}

export interface BentoCellProps {
  span: number;
  maxColumns?: number;
  children: ReactNode;
  className?: string;
}

export function BentoCell({ span, maxColumns = 12, children, className }: BentoCellProps) {
  const safeSpan = Math.max(1, Math.min(maxColumns, span));
  return (
    <div style={{ gridColumn: `span ${safeSpan} / span ${safeSpan}` }} className={cn("min-w-0 flex", className)}>
      {children}
    </div>
  );
}

export interface BentoCardProps {
  title: ReactNode;
  description?: string;
  icon?: ReactNode;
  href?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function BentoCard({
  title,
  description,
  icon,
  href,
  actions,
  footer,
  children,
  className,
}: BentoCardProps) {
  const onNavigate = useOptionalOrbitNavigate();
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
      href &&
      href.startsWith("/") &&
      !href.startsWith("//") &&
      onNavigate &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  const titleNode = href ? (
    <a
      href={href}
      onClick={handleLinkClick}
      className="inline-flex items-center min-w-0 max-w-full min-h-[44px] md:min-h-0 -my-2.5 md:my-0 hover:text-[var(--accent)] transition-colors focus:outline-none break-words"
    >
      <span>{title}</span>
    </a>
  ) : (
    title
  );

  return (
    <Card className={cn("w-full flex flex-col justify-between gap-4 min-w-0", className)}>
      <CardHeader title={titleNode} description={description} icon={icon} end={actions} headingLevel={2} />
      <div className="flex-1 min-w-0">{children}</div>
      {footer && <div className="pt-2 border-t border-[var(--divider)]">{footer}</div>}
    </Card>
  );
}

export interface BentoMetricProps {
  title: string;
  href?: string;
  icon?: ReactNode;
  value: string;
  unit?: string;
  meta?: string;
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

export function BentoMetric({
  title,
  href,
  icon,
  value,
  unit,
  meta,
  actions,
  loading,
  error,
  onRetry,
  className,
}: BentoMetricProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [compactHeader, setCompactHeader] = useState(false);
  const onNavigate = useOptionalOrbitNavigate();
  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
      href &&
      href.startsWith("/") &&
      !href.startsWith("//") &&
      onNavigate &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setCompactHeader(w < 235);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const body = loading ? (
    <SkeletonBlock className="h-12 w-full rounded-[12px]" />
  ) : error ? (
    <ErrorState message={error} onRetry={onRetry} />
  ) : (
    <div className="space-y-1.5">
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className="text-[28px] leading-[34px] font-semibold text-[var(--heading)] tabular-nums">
          {value}
        </span>
        {unit && (
          <span className="text-[14px] leading-[20px] font-medium text-[var(--secondary)]">
            {unit}
          </span>
        )}
      </div>
      {meta && <p className="text-[12px] leading-[16px] text-[var(--muted)] break-words">{meta}</p>}
    </div>
  );

  if (compactHeader) {
    return (
      <div ref={cardRef} className="w-full min-w-0">
        <Card className={cn("w-full flex flex-col justify-between gap-3 min-w-0 min-h-[120px]", className)}>
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 min-w-0">
              {icon && <div className="shrink-0">{icon}</div>}
              {actions && <div className="shrink-0">{actions}</div>}
            </div>
            <h2 className="text-[16px] leading-[22px] font-semibold text-[var(--heading)] break-words min-w-0">
              {href ? (
                <a
                  href={href}
                  onClick={handleLinkClick}
                  className="inline-flex items-center min-h-[44px] -my-2 hover:text-[var(--accent)] transition-colors focus:outline-none break-words"
                >
                  <span>{title}</span>
                </a>
              ) : (
                title
              )}
            </h2>
          </div>
          <div className="flex-1 min-w-0">{body}</div>
        </Card>
      </div>
    );
  }

  return (
    <div ref={cardRef} className="w-full min-w-0">
      <BentoCard title={title} href={href} icon={icon} actions={actions} className={cn("min-h-[120px]", className)}>
        {body}
      </BentoCard>
    </div>
  );
}

export interface BentoProgressProps {
  title: string;
  href?: string;
  icon?: ReactNode;
  value: string;
  unit?: string;
  subtitle?: string;
  percent: number | null;
  tone?: ProgressTone;
  progressLabel: string;
  progressValueText?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

export function BentoProgress({
  title,
  href,
  icon,
  value,
  unit,
  subtitle,
  percent,
  tone = "accent",
  progressLabel,
  progressValueText,
  meta,
  actions,
  footer,
  loading,
  error,
  onRetry,
  className,
}: BentoProgressProps) {
  return (
    <BentoCard
      title={typeof title === "string" ? title : undefined}
      href={href}
      icon={icon}
      actions={actions}
      footer={footer}
      className={cn("min-h-[160px]", className)}
    >
      {loading ? (
        <SkeletonBlock className="h-20 w-full rounded-[12px]" />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-[32px] leading-[38px] sm:text-[36px] sm:leading-[44px] font-semibold text-[var(--heading)] tabular-nums">
                {value}
              </span>
              {unit && (
                <span className="text-[14px] leading-[20px] font-medium text-[var(--secondary)]">
                  {unit}
                </span>
              )}
            </div>
            {subtitle && (
              <span className="text-[13px] leading-[18px] text-[var(--secondary)] tabular-nums">
                {subtitle}
              </span>
            )}
          </div>
          <ProgressBar percent={percent} tone={tone} label={progressLabel} valueText={progressValueText} />
          {meta && <div className="text-[13px] leading-[18px] text-[var(--secondary)]">{meta}</div>}
        </div>
      )}
    </BentoCard>
  );
}

export interface BentoChartFact {
  id: string;
  label: string;
  value: string;
}

export interface BentoChartProps {
  title: string;
  href?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  facts?: BentoChartFact[];
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function BentoChart({
  title,
  href,
  icon,
  actions,
  facts,
  children,
  footer,
  className,
}: BentoChartProps) {
  return (
    <BentoCard title={title} href={href} icon={icon} actions={actions} footer={footer} className={className}>
      <div className="space-y-3">
        {facts && facts.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-[12px] bg-[var(--input)] p-3">
            {facts.map((fact) => (
              <div key={fact.id} className="min-w-0 flex flex-col justify-between gap-1">
                <div data-stat-label="true" className="text-[12px] leading-[16px] text-[var(--secondary)] break-words">
                  {fact.label}
                </div>
                <div className="text-[16px] leading-[22px] font-semibold text-[var(--heading)] tabular-nums">
                  {fact.value}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="min-h-[180px] min-w-0">{children}</div>
      </div>
    </BentoCard>
  );
}

export interface BentoActivityProps {
  title: string;
  href?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  children: ReactNode;
  className?: string;
}

export function BentoActivity({
  title,
  href,
  icon,
  actions,
  loading,
  error,
  empty,
  emptyTitle = "Пока пусто",
  emptyDescription = "Новые записи появятся здесь.",
  onRetry,
  children,
  className,
}: BentoActivityProps) {
  return (
    <BentoCard title={title} href={href} icon={icon} actions={actions} className={className}>
      {loading ? (
        <div className="space-y-2">
          <SkeletonBlock className="h-12 w-full rounded-[10px]" />
          <SkeletonBlock className="h-12 w-full rounded-[10px]" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : empty ? (
        <EmptyState variant="card" title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="divide-y divide-[var(--divider)]">{children}</div>
      )}
    </BentoCard>
  );
}

export interface BentoCalendarItem {
  id: string;
  title: string;
  date: DateOnly;
  pinned?: boolean;
}

export interface BentoCalendarProps {
  title: string;
  href?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  items: BentoCalendarItem[];
  todayDate: DateOnly;
  locale?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

export function BentoCalendar({
  title,
  href,
  icon,
  actions,
  items,
  todayDate,
  locale = "ru-RU",
  loading,
  error,
  onRetry,
  className,
}: BentoCalendarProps) {
  return (
    <BentoCard title={title} href={href} icon={icon} actions={actions} className={className}>
      {loading ? (
        <div className="space-y-2">
          <SkeletonBlock className="h-14 w-full rounded-[12px]" />
          <SkeletonBlock className="h-14 w-full rounded-[12px]" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <EmptyState variant="card" title="Нет ближайших событий" description="Добавьте событие в разделе «События»." />
      ) : (
        <div className="divide-y divide-[var(--divider)]">
          {items.map((ev) => (
            <div key={ev.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3 min-w-0">
              <DateTile date={ev.date} isToday={ev.date === todayDate} locale={locale} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-[20px] font-medium text-[var(--heading)] truncate">
                  {ev.title}
                </p>
                <RelativeDate date={ev.date} todayDate={todayDate} locale={locale} />
              </div>
            </div>
          ))}
        </div>
      )}
    </BentoCard>
  );
}

export interface BentoStatusProps {
  title: string;
  href?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  children: ReactNode;
  className?: string;
}

export function BentoStatus({
  title,
  href,
  icon,
  actions,
  loading,
  error,
  empty,
  emptyTitle = "Нет сервисов",
  emptyDescription = "Добавьте сервисы в разделе «Сервисы».",
  onRetry,
  children,
  className,
}: BentoStatusProps) {
  return (
    <BentoCard title={title} href={href} icon={icon} actions={actions} className={className}>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <SkeletonBlock className="h-14 w-full rounded-[12px]" />
          <SkeletonBlock className="h-14 w-full rounded-[12px]" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : empty ? (
        <EmptyState variant="card" title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">{children}</div>
      )}
    </BentoCard>
  );
}

export interface BentoQuickActionsProps {
  children: ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function BentoQuickActions({ children, columns = 2, className }: BentoQuickActionsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || columns !== 3) return;
    const update = () => setContainerWidth(el.getBoundingClientRect().width);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [columns]);

  const colsClass =
    columns === 4
      ? "grid-cols-2 sm:grid-cols-4"
      : columns === 3
        ? containerWidth > 0 && containerWidth < 240
          ? "grid-cols-1"
          : "grid-cols-3"
        : "grid-cols-2";

  return (
    <div
      ref={containerRef}
      data-bento-quick-actions="true"
      className={cn("grid gap-2", colsClass, className)}
    >
      {children}
    </div>
  );
}
