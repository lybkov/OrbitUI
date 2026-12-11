import * as echarts from "echarts";
import type { ReactNode } from "react";
import { useRef } from "react";
import { cn } from "../lib/cn";
import { useEChartsInstance } from "../lib/useEChartsInstance";
import { PageLoader } from "./FluidLoader";
import { useIsMobileViewport } from "./Modal";
import { EmptyState, ErrorState } from "./States";

export function withColorAlpha(color: string, alpha: number): string {
  const trimmed = color.trim();
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex.slice(0, 6);
    if (full.length === 6) {
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
    }
  }
  const rgbMatch = trimmed.match(/rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
  }
  return trimmed;
}

export function computeAreaScaleMax(maxValue: number): number {
  if (!Number.isFinite(maxValue) || maxValue <= 0) return 60;
  const padded = maxValue * 1.15;
  const magnitude = 10 ** Math.floor(Math.log10(padded));
  const step = magnitude >= 100 ? magnitude / 2 : Math.max(10, magnitude / 2);
  return Math.ceil(padded / step) * step;
}

export interface AreaPointLabelPlacement {
  show: boolean;
  align: "left" | "center" | "right";
  position: "top" | "bottom";
  offset: [number, number];
  text: string;
}

export interface AreaGridLayout {
  left: number;
  right: number;
  top: number;
  bottom: number;
  paddingX: number;
  yAxisMargin: number;
  plotLeft: number;
  plotRight: number;
  plotWidth: number;
  plotHeight: number;
}

export function computeAreaGridLayout(options: {
  chartWidth: number;
  chartHeight: number;
  yMax: number;
}): AreaGridLayout {
  const chartWidth = Math.max(200, options.chartWidth);
  const chartHeight = Math.max(120, options.chartHeight);
  const paddingX = chartWidth < 640 ? 12 : 14;
  const yMaxText = new Intl.NumberFormat("ru-RU").format(options.yMax);
  const yAxisLabelWidth = Math.max(24, Math.ceil(yMaxText.length * 7.5 + 4));
  const yAxisMargin = 8 + paddingX;
  const left = Math.max(44, yAxisLabelWidth + yAxisMargin + 4);
  const right = paddingX;
  const top = 26;
  const bottom = 28;
  const plotLeft = left;
  const plotRight = Math.max(plotLeft + 40, chartWidth - right);
  const plotWidth = plotRight - plotLeft;
  const plotHeight = Math.max(40, chartHeight - top - bottom);
  return {
    left,
    right,
    top,
    bottom,
    paddingX,
    yAxisMargin,
    plotLeft,
    plotRight,
    plotWidth,
    plotHeight,
  };
}

interface LabelBox {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

function boxesOverlap(a: LabelBox, b: LabelBox, gapX: number, gapY: number): boolean {
  return !(a.x2 + gapX <= b.x1 || b.x2 + gapX <= a.x1 || a.y2 + gapY <= b.y1 || b.y2 + gapY <= a.y1);
}

export function computeAreaPointLabels(
  series: readonly ChartSeriesPoint[],
  options: {
    chartWidth: number;
    chartHeight: number;
    yMin: number;
    yMax: number;
    variant?: "default" | "glass";
    targetLine?: ChartTargetLine | null;
    unit?: string;
  },
): AreaPointLabelPlacement[] {
  const result: AreaPointLabelPlacement[] = series.map((p) => ({
    show: false,
    align: "center",
    position: "top",
    offset: [0, -6],
    text: p.value !== null && p.value !== undefined ? new Intl.NumberFormat("ru-RU").format(p.value) : "",
  }));

  if (options.variant !== "glass" || series.length === 0) {
    return result;
  }

  const validIndices = series
    .map((p, idx) => (p.value !== null && p.value !== undefined ? idx : -1))
    .filter((idx) => idx >= 0);
  if (validIndices.length === 0) {
    return result;
  }

  const grid = computeAreaGridLayout({
    chartWidth: options.chartWidth,
    chartHeight: options.chartHeight,
    yMax: options.yMax,
  });

  const ySpan = Math.max(1, options.yMax - options.yMin);
  const firstValid = validIndices[0]!;
  const lastValid = validIndices[validIndices.length - 1]!;
  const labelH = 16;
  const minGap = 8;

  let targetLineBox: LabelBox | null = null;
  let targetLabelBox: LabelBox | null = null;
  if (options.targetLine && options.targetLine.value >= options.yMin && options.targetLine.value <= options.yMax) {
    const targetText =
      options.targetLine.label ??
      `Лимит: ${options.targetLine.value}${options.unit ? ` ${options.unit}` : ""}`;
    const targetW = Math.max(40, Math.ceil(targetText.length * 6.8 + 8));
    const targetY = grid.top + (1 - (options.targetLine.value - options.yMin) / ySpan) * grid.plotHeight;
    targetLineBox = {
      x1: grid.plotLeft,
      x2: grid.plotRight,
      y1: targetY - 1,
      y2: targetY + 1,
    };
    targetLabelBox = {
      x1: grid.plotRight - targetW - 4,
      x2: grid.plotRight,
      y1: targetY - 18,
      y2: targetY - 2,
    };
  }

  const priorityOrder: number[] = [];
  priorityOrder.push(firstValid);
  if (lastValid !== firstValid) priorityOrder.push(lastValid);
  for (const idx of validIndices) {
    if (idx !== firstValid && idx !== lastValid) {
      priorityOrder.push(idx);
    }
  }

  const acceptedBoxes: LabelBox[] = [];

  for (const idx of priorityOrder) {
    const point = series[idx]!;
    const val = point.value!;
    const text = result[idx]!.text;
    const labelW = Math.max(16, Math.ceil(text.length * 7.5 + 4));

    const xCenter =
      series.length === 1
        ? grid.plotLeft + grid.plotWidth / 2
        : grid.plotLeft + (idx / (series.length - 1)) * grid.plotWidth;
    const yCenter = grid.top + (1 - (val - options.yMin) / ySpan) * grid.plotHeight;

    let defaultAlign: "left" | "center" | "right" = "center";
    if (validIndices.length > 1) {
      if (idx === firstValid) defaultAlign = "left";
      else if (idx === lastValid) defaultAlign = "right";
    }

    const alignCandidates: Array<"left" | "center" | "right"> =
      idx === firstValid && validIndices.length > 1
        ? ["left", "center"]
        : idx === lastValid && validIndices.length > 1
          ? ["right", "center"]
          : ["center", "left", "right"];

    const yCandidates: Array<{ position: "top" | "bottom"; offset: [number, number]; y1: number; y2: number }> = [
      { position: "top", offset: [0, -6], y1: yCenter - 6 - labelH, y2: yCenter - 6 },
      { position: "top", offset: [0, -12], y1: yCenter - 12 - labelH, y2: yCenter - 12 },
      { position: "bottom", offset: [0, 8], y1: yCenter + 8, y2: yCenter + 8 + labelH },
      { position: "bottom", offset: [0, 14], y1: yCenter + 14, y2: yCenter + 14 + labelH },
    ];

    const tryPlace = (align: "left" | "center" | "right"): boolean => {
      const x1 = align === "left" ? xCenter : align === "right" ? xCenter - labelW : xCenter - labelW / 2;
      const x2 = x1 + labelW;
      if (x1 < grid.plotLeft - 2 || x2 > grid.plotRight + 2) {
        return false;
      }

      for (const cand of yCandidates) {
        if (cand.y1 < 6) continue;
        if (cand.y2 > grid.top + grid.plotHeight - minGap) continue;
        const box: LabelBox = { x1, x2, y1: cand.y1, y2: cand.y2 };
        if (targetLineBox && boxesOverlap(box, targetLineBox, 0, minGap)) continue;
        if (targetLabelBox && boxesOverlap(box, targetLabelBox, minGap, minGap)) continue;
        if (acceptedBoxes.some((existing) => boxesOverlap(box, existing, minGap, minGap))) continue;

        acceptedBoxes.push(box);
        result[idx] = {
          show: true,
          align,
          position: cand.position,
          offset: cand.offset,
          text,
        };
        return true;
      }
      return false;
    };

    if (!tryPlace(defaultAlign)) {
      for (const altAlign of alignCandidates) {
        if (altAlign !== defaultAlign && tryPlace(altAlign)) {
          break;
        }
      }
    }
  }

  return result;
}

export interface ChartSeriesPoint {
  label: string;
  value: number | null;
  limitValue?: number;
  fullLabel?: string;
  isoDate?: string;
  status?: string;
  statusLabel?: string;
  isExceeded?: boolean;
  isZero?: boolean;
  isOff?: boolean;
  isMissing?: boolean;
  isFuture?: boolean;
}

import { useOptionalTheme } from "../theme/ThemeProvider";
export type ChartVariant = "default" | "glass";
export interface ChartTargetLine {
  value: number;
  label?: string;
}

export interface ChartFrameProps {
  title?: string;
  controls?: ReactNode;
  summaryStats?: ReactNode;
  footer?: ReactNode;
  series: readonly ChartSeriesPoint[];
  unit?: string;
  height?: number;
  yMin?: number;
  yMax?: number;
  yInterval?: number;
  type?: "area" | "bar";
  variant?: ChartVariant;
  targetLine?: ChartTargetLine | null;
  summaryLabel?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onPointClick?: (point: ChartSeriesPoint, index: number) => void;
  className?: string;
}

export function ChartFrame({
  title,
  controls,
  summaryStats,
  footer,
  series,
  unit = "",
  height,
  yMin,
  yMax,
  yInterval,
  type = "area",
  variant = "glass",
  targetLine,
  summaryLabel,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = "Нет данных",
  emptyDescription = "Данные для отображения графика отсутствуют.",
  onPointClick,
  className,
}: ChartFrameProps) {
  const isMobile = useIsMobileViewport();
  const resolvedHeight = height ?? (isMobile ? 168 : 204);
  const containerRef = useRef<HTMLDivElement>(null);
  const onPointClickRef = useRef(onPointClick);
  onPointClickRef.current = onPointClick;
  const seriesRef = useRef(series);
  seriesRef.current = series;
  const themeCtx = useOptionalTheme();
  const resolvedTheme = themeCtx?.resolvedTheme ?? "light";
  const accentColor = themeCtx?.accentColor ?? null;
  const animations = themeCtx?.animations ?? true;
  const isChartActive = !error && series.length > 0;
  const hasVaryingLimits =
    type === "bar" &&
    series.some((p) => p.limitValue !== undefined) &&
    new Set(series.map((p) => p.limitValue).filter((v) => v !== undefined)).size > 1;
  const seriesShapeKey = `${type}:${hasVaryingLimits ? 1 : 0}`;
  const prevSeriesShapeRef = useRef<string | null>(null);

  const computeLayoutForSize = (chartWidth: number, chartHeight: number) => {
    const values = series.map((p) => p.value);
    const maxSeriesVal = Math.max(
      0,
      ...values.filter((v): v is number => v !== null && v !== undefined),
      ...series.map((p) => p.limitValue ?? 0),
      targetLine?.value ?? 0,
    );
    const computedYMax = yMax ?? computeAreaScaleMax(maxSeriesVal);
    const computedYMin = yMin ?? 0;
    const areaGrid =
      type === "area"
        ? computeAreaGridLayout({
            chartWidth,
            chartHeight,
            yMax: computedYMax,
          })
        : null;
    const pointLabels =
      type === "area"
        ? computeAreaPointLabels(series, {
            chartWidth,
            chartHeight,
            yMin: computedYMin,
            yMax: computedYMax,
            variant,
            targetLine,
            unit,
          })
        : null;
    return { computedYMin, computedYMax, areaGrid, pointLabels };
  };

  useEChartsInstance({
    containerRef,
    active: isChartActive,
    renderer: type === "area" ? "canvas" : "svg",
    animationsEnabled: animations,
    onInit: (chart) => {
      chart.on("click", (params: { dataIndex?: number }) => {
        const idx = params.dataIndex;
        if (typeof idx === "number" && idx >= 0 && idx < seriesRef.current.length) {
          const pt = seriesRef.current[idx];
          if (pt) onPointClickRef.current?.(pt, idx);
        }
      });
    },
    getReplaceMerge: () => {
      const prev = prevSeriesShapeRef.current;
      prevSeriesShapeRef.current = seriesShapeKey;
      if (prev !== null && prev !== seriesShapeKey) {
        return ["series"];
      }
      return undefined;
    },
    getSignature: (width, heightPx) => {
      const { areaGrid, pointLabels } = computeLayoutForSize(width, heightPx);
      return JSON.stringify({
        type,
        variant,
        unit,
        height: resolvedHeight,
        yMin: yMin ?? null,
        yMax: yMax ?? null,
        yInterval: yInterval ?? null,
        resolvedTheme,
        accentColor,
        animations,
        targetLine: targetLine ? { value: targetLine.value, label: targetLine.label ?? null } : null,
        areaGrid,
        pointLabels,
        series: series.map((p) => [
          p.isoDate ?? "",
          p.label,
          p.fullLabel ?? "",
          p.value,
          p.limitValue ?? null,
          p.status ?? "",
          Boolean(p.isExceeded),
          Boolean(p.isZero),
          Boolean(p.isOff),
          Boolean(p.isMissing),
          Boolean(p.isFuture),
          p.statusLabel ?? "",
        ]),
      });
    },
    buildOption: ({ width: chartWidth, height: chartHeight, shouldAnimate }) => {
      const style = getComputedStyle(document.documentElement);
      const accent = style.getPropertyValue("--accent").trim() || "#1677ff";
      const accentInk = style.getPropertyValue("--accent-ink").trim() || "#0756bf";
      const danger = style.getPropertyValue("--danger").trim() || "#c92c3b";
      const warning = style.getPropertyValue("--warning").trim() || "#98630f";
      const muted = style.getPropertyValue("--muted").trim() || "#626c80";
      const divider = style.getPropertyValue("--divider").trim() || "#e1e4ec";
      const raised = style.getPropertyValue("--raised").trim() || "#f7f8fb";
      const elevatedBg = style.getPropertyValue("--elevated-fallback").trim() || raised;
      const elevatedBorder = style.getPropertyValue("--border").trim() || "#d9dde6";
      const text = style.getPropertyValue("--text").trim() || "#101318";
      const border = style.getPropertyValue("--border").trim() || "#d9dde6";

      const labels = series.map((p) => p.label);
      const values = series.map((p) => p.value);

      const markLineOption =
        !hasVaryingLimits && targetLine && targetLine.value >= 0
          ? {
              symbol: ["none", "none"],
              silent: true,
              lineStyle: {
                color: warning,
                type: "dashed" as const,
                width: 1.5,
              },
              label: {
                show: true,
                position: "insideEndTop" as const,
                formatter: targetLine.label ?? `Лимит: ${targetLine.value}${unit ? ` ${unit}` : ""}`,
                color: warning,
                fontSize: 11,
                fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
              },
              data: [{ yAxis: targetLine.value }],
            }
          : { data: [] };

      const barData = series.map((p) => {
        if (p.value === null || p.value === undefined) {
          return null;
        }
        if (p.isZero && p.value === 0) {
          return {
            value: 0,
            itemStyle: { color: accentInk },
            label: {
              show: true,
              position: "top" as const,
              formatter: "0",
              color: text,
              fontSize: 11,
              fontWeight: 600,
            },
          };
        }
        if (p.isOff && p.value > 0) {
          return {
            value: p.value,
            itemStyle: {
              color: accent,
              opacity: 0.55,
              borderColor: accentInk,
              borderWidth: 1.5,
              borderType: "dashed" as const,
              borderRadius: [6, 6, 0, 0],
            },
          };
        }
        if (p.isExceeded) {
          return {
            value: p.value,
            itemStyle: {
              color: danger,
              borderRadius: [6, 6, 0, 0],
            },
          };
        }
        return {
          value: p.value,
          itemStyle: {
            color: accent,
            borderRadius: [6, 6, 0, 0],
          },
        };
      });

      const baselineMarkers =
        type === "bar"
          ? series.map((p) => {
              if (p.isMissing) {
                return {
                  value: 0,
                  symbol: "diamond",
                  symbolSize: 8,
                  itemStyle: { color: warning, borderColor: raised, borderWidth: 1.5 },
                };
              }
              if (p.isOff && (p.value === null || p.value === 0)) {
                return {
                  value: 0,
                  symbol: "circle",
                  symbolSize: 6,
                  itemStyle: { color: raised, borderColor: muted, borderWidth: 1.5 },
                };
              }
              if (p.isFuture && (p.value === null || p.value === 0)) {
                return {
                  value: 0,
                  symbol: "rect",
                  symbolSize: [8, 3],
                  itemStyle: { color: border },
                };
              }
              return null;
            })
          : [];

      const { computedYMin, computedYMax, areaGrid, pointLabels } = computeLayoutForSize(
        chartWidth,
        chartHeight,
      );
      const validValuesCount = values.filter((v) => v !== null && v !== undefined).length;

      const seriesList: echarts.SeriesOption[] =
        type === "bar"
          ? [
              {
                id: "bar-main",
                type: "bar",
                data: barData,
                barMaxWidth: 28,
                markLine: markLineOption,
              },
              {
                id: "bar-markers",
                type: "scatter",
                data: baselineMarkers,
                silent: false,
                z: 5,
              },
              ...(hasVaryingLimits
                ? [
                    {
                      id: "bar-limit",
                      type: "line" as const,
                      name: "Лимит",
                      step: "middle" as const,
                      data: series.map((p) => p.limitValue ?? null),
                      showSymbol: false,
                      lineStyle: {
                        color: warning,
                        type: "dashed" as const,
                        width: 1.5,
                      },
                      z: 4,
                    },
                  ]
                : []),
            ]
          : [
              {
                id: "area-main",
                type: "line",
                clip: true,
                data: series.map((p, idx) => {
                  if (p.value === null || p.value === undefined) return null;
                  const lbl = pointLabels?.[idx];
                  return {
                    value: p.value,
                    symbol: "circle",
                    symbolSize: 8,
                    itemStyle: {
                      color: p.isExceeded ? danger : accent,
                      borderColor: raised,
                      borderWidth: 2,
                    },
                    label: lbl
                      ? {
                          show: lbl.show,
                          position: lbl.position,
                          align: lbl.align,
                          offset: lbl.offset,
                          formatter: lbl.text,
                          color: text,
                          fontSize: 12,
                          fontWeight: 500,
                          fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
                        }
                      : { show: false },
                  };
                }),
                smooth: validValuesCount >= 3 ? 0.35 : false,
                smoothMonotone: "x",
                connectNulls: false,
                showSymbol: true,
                symbol: "circle",
                symbolSize: 8,
                lineStyle: { color: accent, width: 3 },
                itemStyle: { color: accent },
                areaStyle:
                  validValuesCount >= 2
                    ? {
                        opacity: 1,
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                          {
                            offset: 0,
                            color: withColorAlpha(accent, variant === "glass" ? 0.34 : 0.18),
                          },
                          { offset: 1, color: withColorAlpha(accent, 0) },
                        ]),
                      }
                    : { opacity: 0 },
                markLine: markLineOption,
              },
            ];

      return {
        backgroundColor: "transparent",
        animation: shouldAnimate,
        animationDuration: shouldAnimate ? 280 : 0,
        grid:
          type === "area" && areaGrid
            ? {
                left: areaGrid.left,
                right: areaGrid.right,
                top: areaGrid.top,
                bottom: areaGrid.bottom,
              }
            : {
                left: 44,
                right: 16,
                top: 26,
                bottom: 28,
              },
        tooltip: {
          trigger: "axis",
          confine: true,
          axisPointer: { type: type === "bar" ? "shadow" : "line" },
          backgroundColor: elevatedBg,
          borderColor: elevatedBorder,
          borderWidth: 1,
          borderRadius: 12,
          textStyle: {
            color: text,
            fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
            fontSize: 12,
          },
          formatter: (params: unknown) => {
            const arr = Array.isArray(params) ? params : [params];
            const first = arr[0] as { dataIndex?: number; name?: string } | undefined;
            const idx = first?.dataIndex ?? -1;
            const point = idx >= 0 ? seriesRef.current[idx] : undefined;
            if (!point) return "";
            const valStr =
              point.value === null || point.value === undefined
                ? "—"
                : `${new Intl.NumberFormat("ru-RU").format(point.value)}${unit ? ` ${unit}` : ""}`;
            const titleText = point.fullLabel ?? point.label;
            const statusHtml = point.statusLabel
              ? `<div style="color:${muted};margin-top:2px">${point.statusLabel}</div>`
              : "";
            const limitHtml =
              point.limitValue !== undefined
                ? `<div style="color:${muted};font-variant-numeric:tabular-nums">Лимит: ${new Intl.NumberFormat("ru-RU").format(point.limitValue)}${unit ? ` ${unit}` : ""}</div>`
                : "";
            const exceededHtml = point.isExceeded
              ? `<div style="color:${danger};font-weight:500;margin-top:2px">Лимит превышен</div>`
              : "";
            return `<div style="font-weight:600">${titleText}</div><div style="font-variant-numeric:tabular-nums;margin-top:2px">${valStr}</div>${limitHtml}${statusHtml}${exceededHtml}`;
          },
        },
        xAxis: {
          id: "x-main",
          type: "category",
          data: labels,
          boundaryGap: type === "bar",
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: muted,
            fontSize: 11,
            fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
          },
        },
        yAxis: {
          id: "y-main",
          type: "value",
          min: computedYMin,
          max: computedYMax,
          interval: yInterval,
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: {
            lineStyle: {
              color: divider,
              type: "dashed",
              width: 1,
            },
          },
          axisLabel: {
            color: muted,
            fontSize: 11,
            margin: type === "area" && areaGrid ? areaGrid.yAxisMargin : 8,
            fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
            formatter: (val: number) => new Intl.NumberFormat("ru-RU").format(val),
          },
        },
        series: seriesList,
      };
    },
    deps: [series, unit, resolvedHeight, yMin, yMax, yInterval, type, variant, targetLine, resolvedTheme, accentColor, animations, loading, error],
  });

  const numericValues = series.filter((p) => p.value !== null);
  const latestPoint = numericValues[numericValues.length - 1];

  return (
    <div className={cn("orb-card orb:flex orb:flex-col orb:gap-4", className)}>
      {(title || controls) && (
        <div className="orb:flex orb:flex-col orb:md:flex-row orb:md:items-center orb:justify-between orb:gap-3">
          {title && (
            <h2 className="orb:text-[18px] orb:leading-[24px] orb:md:text-[22px] orb:md:leading-[28px] orb:font-semibold orb:text-[var(--text)]">
              {title}
            </h2>
          )}
          {controls && <div className="orb:shrink-0">{controls}</div>}
        </div>
      )}

      {summaryStats}

      {loading && series.length === 0 ? (
        <div style={{ minHeight: `${resolvedHeight}px` }} className="orb:flex orb:items-center orb:justify-center">
          <PageLoader label="Загрузка графика..." />
        </div>
      ) : error ? (
        <div style={{ minHeight: `${resolvedHeight}px` }} className="orb:flex orb:items-center orb:justify-center">
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      ) : series.length === 0 ? (
        <div style={{ minHeight: `${resolvedHeight}px` }} className="orb:flex orb:items-center orb:justify-center">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <div
          ref={containerRef}
          style={{ height: `${resolvedHeight}px` }}
          className="orb:w-full orb:min-w-0"
          role="img"
          aria-label={
            summaryLabel ??
            `${title ?? "График"}${latestPoint ? `: последнее значение ${latestPoint.value}${unit ? ` ${unit}` : ""} (${latestPoint.label})` : ""}`
          }
        />
      )}

      <div className="orb:sr-only">
        <table aria-label={title ?? "Данные графика"}>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Значение</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {series.map((point, idx) => (
              <tr key={point.isoDate ?? `${point.label}-${idx}`}>
                <td>{point.fullLabel ?? point.label}</td>
                <td>
                  {point.value === null || point.value === undefined
                    ? "—"
                    : `${point.value}${unit ? ` ${unit}` : ""}`}
                </td>
                <td>{point.statusLabel ?? (point.value !== null ? "Данные" : "Нет данных")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {footer}
    </div>
  );
}
