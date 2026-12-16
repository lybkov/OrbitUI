import { HTMLAttributes, ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";

export type LayoutGap = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "card" | "section";

const GAP_CLASSES: Record<LayoutGap, string> = {
  none: "orb:gap-0",
  xs: "orb:gap-[var(--s1)]",
  sm: "orb:gap-[var(--s2)]",
  md: "orb:gap-[var(--s3)]",
  lg: "orb:gap-[var(--s4)]",
  xl: "orb:gap-[var(--s6)]",
  card: "orb:gap-[var(--gap)]",
  section: "orb:gap-[var(--section-gap)]",
};

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: LayoutGap;
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  children: ReactNode;
}

const ALIGN_MAP = {
  start: "orb:items-start",
  center: "orb:items-center",
  end: "orb:items-end",
  stretch: "orb:items-stretch",
};

const JUSTIFY_MAP = {
  start: "orb:justify-start",
  center: "orb:justify-center",
  end: "orb:justify-end",
  between: "orb:justify-between",
};

export function Stack({
  gap = "card",
  align = "stretch",
  justify = "start",
  className,
  children,
  ...props
}: StackProps) {
  return (
    <div
      className={cn(
        "orb:flex orb:flex-col orb:min-w-0",
        GAP_CLASSES[gap],
        ALIGN_MAP[align],
        JUSTIFY_MAP[justify],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface InlineProps extends HTMLAttributes<HTMLDivElement> {
  gap?: LayoutGap;
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
  children: ReactNode;
}

export function Inline({
  gap = "sm",
  align = "center",
  justify = "start",
  wrap = true,
  className,
  children,
  ...props
}: InlineProps) {
  return (
    <div
      className={cn(
        "orb:flex orb:flex-row orb:min-w-0",
        wrap ? "orb:flex-wrap" : "orb:flex-nowrap",
        GAP_CLASSES[gap],
        ALIGN_MAP[align],
        JUSTIFY_MAP[justify],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type GridMode = "uniform" | "bento" | "single";
export type GridBreakpoint = "desktop" | "tablet" | "mobile";

export function resolveGridColumnsForWidth(width: number): {
  breakpoint: GridBreakpoint;
  columns: 12 | 6 | 2 | 1;
} {
  if (width >= 1100) return { breakpoint: "desktop", columns: 12 };
  if (width >= 720) return { breakpoint: "tablet", columns: 6 };
  if (width >= 360) return { breakpoint: "mobile", columns: 2 };
  return { breakpoint: "mobile", columns: 1 };
}

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  mode?: GridMode;
  columns?: number;
  minItemWidth?: number;
  gap?: LayoutGap;
  onColumnsChange?: (info: { breakpoint: GridBreakpoint; columns: 12 | 6 | 2 | 1 }) => void;
  children: ReactNode;
}

export function Grid({
  mode = "uniform",
  columns,
  minItemWidth = 260,
  gap = "card",
  onColumnsChange,
  className,
  style,
  children,
  ...props
}: GridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [bentoMeasured, setBentoMeasured] = useState<{
    breakpoint: GridBreakpoint;
    columns: 12 | 6 | 2 | 1;
  }>({ breakpoint: "desktop", columns: 12 });

  useEffect(() => {
    if (mode !== "bento" || columns !== undefined) return;
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const w = el.clientWidth;
      if (w <= 0) return;
      const next = resolveGridColumnsForWidth(w);
      setBentoMeasured((prev) => {
        if (prev.breakpoint === next.breakpoint && prev.columns === next.columns) return prev;
        onColumnsChange?.(next);
        return next;
      });
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [mode, columns, onColumnsChange]);

  let gridTemplateColumns: string;
  if (mode === "single") {
    gridTemplateColumns = "minmax(0, 1fr)";
  } else if (mode === "bento") {
    const activeCols = columns ?? bentoMeasured.columns;
    gridTemplateColumns = `repeat(${activeCols}, minmax(0, 1fr))`;
  } else if (columns) {
    gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
  } else {
    gridTemplateColumns = `repeat(auto-fit, minmax(min(${minItemWidth}px, 100%), 1fr))`;
  }

  return (
    <div
      ref={ref}
      data-grid-mode={mode}
      data-bento-columns={mode === "bento" ? (columns ?? bentoMeasured.columns) : undefined}
      style={{ gridTemplateColumns, ...style }}
      className={cn(
        "orb:grid orb:items-stretch orb:min-w-0 orb:w-full",
        GAP_CLASSES[gap],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  span?: number;
  rowSpan?: number;
  maxColumns?: number;
  children: ReactNode;
}

export function GridItem({
  span = 1,
  rowSpan,
  maxColumns = 12,
  className,
  style,
  children,
  ...props
}: GridItemProps) {
  const safeSpan = Math.max(1, Math.min(maxColumns, span));
  return (
    <div
      style={{
        gridColumn: `span ${safeSpan} / span ${safeSpan}`,
        ...(rowSpan ? { gridRow: `span ${rowSpan} / span ${rowSpan}` } : {}),
        ...style,
      }}
      className={cn("orb:min-w-0 orb:flex orb:flex-col orb:[&>*]:h-full orb:[&>*]:w-full", className)}
      {...props}
    >
      {children}
    </div>
  );
}
