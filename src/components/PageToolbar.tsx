import { MoreHorizontal } from "lucide-react";
import { ReactNode, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";

export interface ToolbarAction {
  id: string;
  label: string;
  icon?: ReactNode;
  variant?: "secondary" | "primary" | "ghost";
  priority?: number;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  primary?: boolean;
  compactOnMobile?: boolean;
  hidden?: boolean;
  renderInline?: () => ReactNode;
}

export interface ToolbarRow {
  id: string;
  start?: ReactNode;
  end?: ReactNode;
  actions?: ToolbarAction[];
  overflowActions?: ToolbarAction[];
  overflowLabel?: string;
}

export interface PageToolbarProps {
  rows: ToolbarRow[];
  ariaLabel?: string;
  surface?: "plain" | "glass";
  className?: string;
}

function splitPrimaryAction(actions: ToolbarAction[]) {
  const primaryIndex = actions.findIndex((a) => a.primary || a.variant === "primary");
  if (primaryIndex === -1) {
    return { primary: undefined, secondary: actions };
  }
  return {
    primary: actions[primaryIndex],
    secondary: actions.filter((_, idx) => idx !== primaryIndex),
  };
}

function rankSecondaryIndices(secondary: ToolbarAction[]): number[] {
  return secondary
    .map((action, index) => ({ index, priority: action.priority ?? 0 }))
    .sort((a, b) => b.priority - a.priority || a.index - b.index)
    .map((entry) => entry.index);
}

export function partitionToolbarActions(actions: ToolbarAction[], maxVisibleCount: number) {
  const active = actions.filter((a) => !a.hidden);
  const { primary, secondary } = splitPrimaryAction(active);
  const ordered = primary ? [...secondary, primary] : secondary;

  if (ordered.length <= maxVisibleCount) {
    return { visible: ordered, overflow: [] as ToolbarAction[] };
  }

  const secondaryBudget = Math.max(0, maxVisibleCount - (primary ? 1 : 0));
  const rankedIndices = rankSecondaryIndices(secondary);
  const visibleSet = new Set(rankedIndices.slice(0, secondaryBudget));
  const visibleSecondary = secondary.filter((_, idx) => visibleSet.has(idx));
  const overflowSecondary = secondary.filter((_, idx) => !visibleSet.has(idx));
  const visible = primary ? [...visibleSecondary, primary] : visibleSecondary;

  return { visible, overflow: overflowSecondary };
}

export interface GeometryActionBudgetInput {
  availableWidth: number;
  secondaryWidths: number[];
  secondaryPriorities?: number[];
  primaryWidth: number;
  overflowTriggerWidth: number;
  gap: number;
}

export function resolveToolbarLayout(input: {
  rowWidth: number;
  startWidth: number;
  endWidth: number;
  secondaryWidths: number[];
  secondaryPriorities?: number[];
  primaryWidth: number;
  overflowTriggerWidth: number;
  gap: number;
}): { stacked: boolean; visibleCount: number } {
  const {
    rowWidth,
    startWidth,
    endWidth,
    secondaryWidths,
    secondaryPriorities,
    primaryWidth,
    overflowTriggerWidth,
    gap,
  } = input;
  if (rowWidth <= 0) {
    return { stacked: false, visibleCount: primaryWidth > 0 ? 1 : 0 };
  }

  const reservedStart = startWidth > 0 ? startWidth + gap : 0;
  const reservedEnd = endWidth > 0 ? endWidth + gap : 0;
  const singleRowAvailable = rowWidth - reservedStart - reservedEnd;
  const minimumActionWidth =
    (primaryWidth > 0 ? primaryWidth : 0) +
    (secondaryWidths.length > 0 ? overflowTriggerWidth + (primaryWidth > 0 ? gap : 0) : 0);

  if (startWidth > 0 && singleRowAvailable < minimumActionWidth) {
    const stackedCount = computeVisibleActionCount({
      availableWidth: Math.max(0, rowWidth - reservedEnd),
      secondaryWidths,
      secondaryPriorities,
      primaryWidth,
      overflowTriggerWidth,
      gap,
    });
    return { stacked: true, visibleCount: stackedCount };
  }

  return {
    stacked: false,
    visibleCount: computeVisibleActionCount({
      availableWidth: singleRowAvailable,
      secondaryWidths,
      secondaryPriorities,
      primaryWidth,
      overflowTriggerWidth,
      gap,
    }),
  };
}

export function computeVisibleActionCount({
  availableWidth,
  secondaryWidths,
  secondaryPriorities,
  primaryWidth,
  overflowTriggerWidth,
  gap,
}: GeometryActionBudgetInput): number {
  const totalSecondary = secondaryWidths.length;
  const hasPrimary = primaryWidth > 0;
  const totalActions = totalSecondary + (hasPrimary ? 1 : 0);
  if (totalActions === 0) return 0;
  if (availableWidth <= 0) return hasPrimary ? 1 : 0;

  const sumAll =
    secondaryWidths.reduce((acc, w) => acc + w, 0) +
    primaryWidth +
    Math.max(0, totalActions - 1) * gap;

  if (sumAll <= availableWidth) {
    return totalActions;
  }

  const reservedForPrimary = hasPrimary ? primaryWidth + gap : 0;
  const reservedForOverflow = overflowTriggerWidth + (hasPrimary || totalSecondary > 0 ? gap : 0);
  let remaining = availableWidth - reservedForPrimary - reservedForOverflow;
  let visibleSecondaryCount = 0;

  const orderedIndices = secondaryWidths
    .map((_, index) => ({ index, priority: secondaryPriorities?.[index] ?? 0 }))
    .sort((a, b) => b.priority - a.priority || a.index - b.index)
    .map((entry) => entry.index);

  for (const idx of orderedIndices) {
    const w = secondaryWidths[idx] ?? 0;
    const needed = w + (visibleSecondaryCount > 0 ? gap : 0);
    if (remaining >= needed) {
      remaining -= needed;
      visibleSecondaryCount += 1;
    } else {
      break;
    }
  }

  return visibleSecondaryCount + (hasPrimary ? 1 : 0);
}

function renderInlineAction(action: ToolbarAction, compact = false) {
  if (action.renderInline) {
    return <span key={action.id} className="orb:inline-flex orb:items-center orb:shrink-0">{action.renderInline()}</span>;
  }
  const iconOnly = compact && Boolean(action.compactOnMobile && action.icon);
  return (
    <Button
      key={action.id}
      variant={action.variant ?? (action.primary ? "primary" : "secondary")}
      disabled={action.disabled}
      loading={action.loading}
      aria-label={iconOnly ? action.label : undefined}
      title={iconOnly ? action.label : undefined}
      onClick={action.onClick}
      className={iconOnly ? "orb:min-w-[44px] orb:min-h-[44px] orb:md:min-w-[var(--button-h)] orb:md:min-h-[var(--button-h)] orb:px-2.5 orb:shrink-0" : undefined}
    >
      {action.icon}
      {!iconOnly && <span>{action.label}</span>}
    </Button>
  );
}

function ToolbarRowView({ row }: { row: ToolbarRow }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const measureGroupRef = useRef<HTMLDivElement>(null);
  const moreMeasureRef = useRef<HTMLDivElement>(null);

  const hasStartAndEnd = Boolean(row.start && row.end);
  const actions = useMemo(
    () => (row.actions ?? row.overflowActions ?? []).filter((a) => !a.hidden),
    [row.actions, row.overflowActions],
  );
  const { primary, secondary } = useMemo(() => splitPrimaryAction(actions), [actions]);
  const secondaryPriorities = useMemo(
    () => secondary.map((action) => action.priority ?? 0),
    [secondary],
  );

  const [layout, setLayout] = useState<{
    stacked: boolean;
    visibleCount: number;
    compact: boolean;
    pairPrimaryWithStart: boolean;
  }>({
    stacked: false,
    visibleCount: actions.length,
    compact: false,
    pairPrimaryWithStart: false,
  });

  const recalculate = useCallback(() => {
    const rowEl = rowRef.current;
    const measureGroupEl = measureGroupRef.current;
    if (!rowEl || (actions.length === 0 && !hasStartAndEnd)) {
      setLayout({ stacked: false, visibleCount: actions.length, compact: false, pairPrimaryWithStart: false });
      return;
    }

    const rowWidth = rowEl.clientWidth;
    if (rowWidth <= 0) {
      setLayout({ stacked: false, visibleCount: actions.length, compact: false, pairPrimaryWithStart: false });
      return;
    }

    const computedGap = Number.parseFloat(getComputedStyle(rowEl).columnGap || "8") || 8;
    const startWidth = startRef.current ? startRef.current.getBoundingClientRect().width : 0;
    const endWidth = endRef.current ? endRef.current.getBoundingClientRect().width : 0;

    const secondaryWidths: number[] = [];
    for (const sec of secondary) {
      const el = measureGroupEl?.querySelector<HTMLElement>(`[data-measure-action="${sec.id}"]`);
      secondaryWidths.push(el ? el.getBoundingClientRect().width : 0);
    }

    const primaryEl =
      primary && measureGroupEl
        ? measureGroupEl.querySelector<HTMLElement>(`[data-measure-action="${primary.id}"]`)
        : null;
    const primaryWidth = primaryEl ? primaryEl.getBoundingClientRect().width : 0;
    const overflowTriggerWidth = moreMeasureRef.current
      ? moreMeasureRef.current.getBoundingClientRect().width
      : 84;

    const fullTry = resolveToolbarLayout({
      rowWidth,
      startWidth,
      endWidth,
      secondaryWidths,
      secondaryPriorities,
      primaryWidth,
      overflowTriggerWidth,
      gap: computedGap,
    });

    const hasCompactable = actions.some((a) => a.compactOnMobile && a.icon);
    if (
      hasCompactable &&
      (fullTry.stacked || fullTry.visibleCount < actions.length || rowWidth < 520)
    ) {
      const compactSecWidths = secondary.map((sec, idx) => {
        if (!(sec.compactOnMobile && sec.icon)) return secondaryWidths[idx] ?? 0;
        const compactEl = measureGroupEl?.querySelector<HTMLElement>(
          `[data-measure-compact="${sec.id}"]`,
        );
        return compactEl ? compactEl.getBoundingClientRect().width : (secondaryWidths[idx] ?? 44);
      });
      const compactPrimaryEl =
        primary && primary.compactOnMobile && primary.icon && measureGroupEl
          ? measureGroupEl.querySelector<HTMLElement>(`[data-measure-compact="${primary.id}"]`)
          : null;
      const compactPrimWidth =
        primary && primary.compactOnMobile && primary.icon
          ? (compactPrimaryEl ? compactPrimaryEl.getBoundingClientRect().width : primaryWidth)
          : primaryWidth;
      const compactTry = resolveToolbarLayout({
        rowWidth,
        startWidth,
        endWidth,
        secondaryWidths: compactSecWidths,
        secondaryPriorities,
        primaryWidth: compactPrimWidth,
        overflowTriggerWidth,
        gap: computedGap,
      });
      const canPairPrimaryWithStart = Boolean(
        row.start &&
          row.end &&
          primary &&
          primary.compactOnMobile &&
          primary.icon &&
          startWidth > 0 &&
          startWidth + computedGap + compactPrimWidth <= rowWidth,
      );

      if (compactTry.stacked && canPairPrimaryWithStart) {
        const reservedEnd = endWidth > 0 ? endWidth + computedGap : 0;
        const forceSecondaryOverflow = rowWidth < 520 && secondary.length >= 2;
        const row2SecondaryVisible = forceSecondaryOverflow
          ? 0
          : computeVisibleActionCount({
              availableWidth: Math.max(0, rowWidth - reservedEnd),
              secondaryWidths: compactSecWidths,
              secondaryPriorities,
              primaryWidth: 0,
              overflowTriggerWidth,
              gap: computedGap,
            });
        const next = {
          stacked: true,
          visibleCount: row2SecondaryVisible + 1,
          compact: true,
          pairPrimaryWithStart: true,
        };
        setLayout((prev) =>
          prev.stacked === next.stacked &&
          prev.visibleCount === next.visibleCount &&
          prev.compact === next.compact &&
          prev.pairPrimaryWithStart === next.pairPrimaryWithStart
            ? prev
            : next,
        );
        return;
      }

      const next = { ...compactTry, compact: true, pairPrimaryWithStart: false };
      setLayout((prev) =>
        prev.stacked === next.stacked &&
        prev.visibleCount === next.visibleCount &&
        prev.compact === next.compact &&
        prev.pairPrimaryWithStart === next.pairPrimaryWithStart
          ? prev
          : next,
      );
      return;
    }

    const next = { ...fullTry, compact: false, pairPrimaryWithStart: false };
    setLayout((prev) =>
      prev.stacked === next.stacked &&
      prev.visibleCount === next.visibleCount &&
      prev.compact === next.compact &&
      prev.pairPrimaryWithStart === next.pairPrimaryWithStart
        ? prev
        : next,
    );
  }, [actions, hasStartAndEnd, primary, row.end, row.start, secondary, secondaryPriorities]);

  useLayoutEffect(() => {
    recalculate();
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) recalculate();
      });
    }
    if (typeof ResizeObserver === "undefined") {
      return () => {
        cancelled = true;
      };
    }
    let rafId = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(recalculate);
    });
    if (rowRef.current) observer.observe(rowRef.current);
    if (startRef.current) observer.observe(startRef.current);
    if (endRef.current) observer.observe(endRef.current);
    if (measureGroupRef.current) observer.observe(measureGroupRef.current);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [recalculate]);

  const { visible, overflow } = useMemo(
    () => partitionToolbarActions(actions, layout.visibleCount),
    [actions, layout.visibleCount],
  );

  const visiblePrimary = primary && visible.includes(primary) ? primary : undefined;
  const visibleSecondary = visiblePrimary ? visible.filter((a) => a !== visiblePrimary) : visible;

  const overflowMenu = overflow.length > 0 && (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" aria-label={row.overflowLabel ?? "Ещё действия"}>
          <MoreHorizontal className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>{row.overflowLabel ?? "Ещё"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {overflow.map((action) => (
          <DropdownMenuItem
            key={action.id}
            disabled={action.disabled || action.loading}
            onSelect={() => {
              action.onClick?.();
            }}
          >
            {action.icon}
            <span>{action.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const measureGroupNode = actions.length > 0 && (
    <div
      ref={measureGroupRef}
      aria-hidden="true"
      className="orb:fixed orb:-top-[9999px] orb:left-0 orb:invisible orb:pointer-events-none orb:flex orb:items-center orb:gap-2 orb:whitespace-nowrap"
    >
      {secondary.map((action) => (
        <span key={action.id} data-measure-action={action.id} className="orb:inline-flex orb:items-center">
          {renderInlineAction(action)}
        </span>
      ))}
      {primary && (
        <span data-measure-action={primary.id} className="orb:inline-flex orb:items-center">
          {renderInlineAction(primary)}
        </span>
      )}
      {actions
        .filter((action) => action.compactOnMobile && action.icon)
        .map((action) => (
          <span
            key={`compact-${action.id}`}
            data-measure-compact={action.id}
            className="orb:inline-flex orb:items-center"
          >
            {renderInlineAction(action, true)}
          </span>
        ))}
      <div ref={moreMeasureRef} className="orb:inline-flex orb:items-center">
        <Button variant="secondary" tabIndex={-1}>
          <MoreHorizontal className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>{row.overflowLabel ?? "Ещё"}</span>
        </Button>
      </div>
    </div>
  );

  if (layout.pairPrimaryWithStart && visiblePrimary) {
    return (
      <div ref={rowRef} className="orb:relative orb:flex orb:flex-col orb:items-stretch orb:gap-2 orb:min-h-[var(--button-h)] orb:min-w-0">
        <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:w-full orb:min-w-0">
          {row.start && (
            <div ref={startRef} className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:min-w-0 orb:shrink-0 orb:max-w-full">
              {row.start}
            </div>
          )}
          {renderInlineAction(visiblePrimary, true)}
        </div>

        <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:w-full orb:min-w-0 orb:flex-wrap">
          {row.end && (
            <div ref={endRef} className="orb:flex orb:items-center orb:gap-2 orb:shrink-0 orb:flex-nowrap">
              {row.end}
            </div>
          )}
          <div className="orb:flex orb:items-center orb:gap-2 orb:ml-auto orb:shrink-0 orb:flex-wrap">
            {visibleSecondary.map((action) => renderInlineAction(action, true))}
            {overflowMenu}
          </div>
        </div>
        {measureGroupNode}
      </div>
    );
  }

  return (
    <div
      ref={rowRef}
      className={cn(
        "orb:relative orb:flex orb:gap-2 orb:min-h-[var(--button-h)] orb:min-w-0",
        layout.stacked ? "orb:flex-col orb:items-stretch" : "orb:items-center orb:justify-between",
      )}
    >
      {row.start && (
        <div ref={startRef} className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:min-w-0 orb:shrink-0 orb:max-w-full">
          {row.start}
        </div>
      )}

      {(actions.length > 0 || row.end) && (
        <div
          className={cn(
            "orb:flex orb:items-center orb:gap-2 orb:min-w-0 orb:max-w-full",
            layout.stacked
              ? "orb:w-full orb:justify-end orb:flex-wrap"
              : "orb:ml-auto orb:shrink-0 orb:flex-wrap orb:lg:flex-nowrap",
          )}
        >
          {row.end && (
            <div ref={endRef} className="orb:flex orb:items-center orb:gap-2 orb:shrink-0 orb:flex-nowrap">
              {row.end}
            </div>
          )}

          {visibleSecondary.map((action) => renderInlineAction(action, layout.compact))}

          {overflowMenu}

          {visiblePrimary && renderInlineAction(visiblePrimary, layout.compact)}
        </div>
      )}

      {measureGroupNode}
    </div>
  );
}

export function PageToolbar({ rows, ariaLabel, surface = "plain", className }: PageToolbarProps) {
  if (rows.length === 0) return null;
  return (
    <section
      aria-label={ariaLabel ?? "Панель управления"}
      data-toolbar-surface={surface}
      className={cn(
        "orb:flex orb:flex-col orb:gap-3 orb:min-w-0 orb:w-full",
        surface === "glass" && "glass orb:rounded-[var(--r-lg)] orb:p-2",
        className,
      )}
    >
      {rows.map((row) => (
        <ToolbarRowView key={row.id} row={row} />
      ))}
    </section>
  );
}
