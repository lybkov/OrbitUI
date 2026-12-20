import * as echarts from "echarts";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useEChartsInstance } from "../lib/useEChartsInstance";
import { useOptionalTheme } from "../theme/ThemeProvider";
import { computeAreaScaleMax, withColorAlpha, type ChartTargetLine } from "./ChartFrame";
import { PageLoader } from "./FluidLoader";
import { useIsMobileViewport } from "./Modal";
import { EmptyState, ErrorState } from "./States";

export type MultiChartTone = "accent" | "success" | "warning" | "danger" | "info" | "muted";

export interface MultiChartSeries {
  id: string;
  name: string;
  data: readonly (number | null)[];
  color?: string;
  tone?: MultiChartTone;
  lineStyle?: "solid" | "dashed" | "dotted";
  area?: boolean;
  unit?: string;
}

export interface MultiSeriesChartProps {
  title?: string;
  controls?: ReactNode;
  summaryStats?: ReactNode;
  footer?: ReactNode;
  labels: readonly string[];
  fullLabels?: readonly string[];
  series: readonly MultiChartSeries[];
  forecastSplitIndex?: number | null;
  forecastLabel?: string;
  unit?: string;
  height?: number;
  yMin?: number;
  yMax?: number;
  targetLines?: readonly ChartTargetLine[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

function resolveToneColor(tone: MultiChartTone | undefined, idx: number, style: CSSStyleDeclaration): string {
  const palette = [
    style.getPropertyValue("--accent").trim() || "#1677ff",
    style.getPropertyValue("--success").trim() || "#1f8f54",
    style.getPropertyValue("--warning").trim() || "#d97706",
    style.getPropertyValue("--danger").trim() || "#c92c3b",
    style.getPropertyValue("--info").trim() || "#0ea5e9",
    style.getPropertyValue("--muted").trim() || "#626c80",
  ];
  switch (tone) {
    case "accent":
      return palette[0]!;
    case "success":
      return palette[1]!;
    case "warning":
      return palette[2]!;
    case "danger":
      return palette[3]!;
    case "info":
      return palette[4]!;
    case "muted":
      return palette[5]!;
    default:
      return palette[idx % palette.length]!;
  }
}

export function MultiSeriesChart({
  title,
  controls,
  summaryStats,
  footer,
  labels,
  fullLabels,
  series,
  forecastSplitIndex,
  forecastLabel = "Прогноз",
  unit = "",
  height,
  yMin = 0,
  yMax,
  targetLines,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = "Нет данных",
  emptyDescription = "Данные для отображения графика отсутствуют.",
  className,
}: MultiSeriesChartProps) {
  const isMobile = useIsMobileViewport();
  const resolvedHeight = height ?? (isMobile ? 196 : 236);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>({});
  const themeCtx = useOptionalTheme();
  const resolvedTheme = themeCtx?.resolvedTheme ?? "light";
  const accentColor = themeCtx?.accentColor ?? null;
  const animations = themeCtx?.animations ?? true;

  const hasAnyPoint =
    labels.length > 0 && series.some((s) => s.data.some((v) => v !== null && v !== undefined));
  const isChartActive = !error && hasAnyPoint;

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEChartsInstance({
    containerRef,
    active: isChartActive,
    renderer: "canvas",
    animationsEnabled: animations,
    deps: [
      labels,
      fullLabels,
      series,
      forecastSplitIndex,
      unit,
      yMin,
      yMax,
      resolvedTheme,
      accentColor,
      animations,
      hiddenIds,
      targetLines,
    ],
    getSignature: () =>
      JSON.stringify({
        labels,
        fullLabels,
        forecastSplitIndex: forecastSplitIndex ?? null,
        unit,
        yMin,
        yMax: yMax ?? null,
        resolvedTheme,
        accentColor,
        animations,
        hiddenIds,
        targetLines,
        series: series.map((s) => [s.id, s.name, s.color ?? "", s.tone ?? "", s.lineStyle ?? "solid", s.data]),
      }),
    buildOption: ({ width: chartWidth, shouldAnimate }) => {
      const style = getComputedStyle(document.documentElement);
      const muted = style.getPropertyValue("--muted").trim() || "#626c80";
      const divider = style.getPropertyValue("--divider").trim() || "#e1e4ec";
      const raised = style.getPropertyValue("--raised").trim() || "#f7f8fb";
      const elevatedBg = style.getPropertyValue("--elevated-fallback").trim() || raised;
      const border = style.getPropertyValue("--border").trim() || "#d9dde6";
      const text = style.getPropertyValue("--text").trim() || "#101318";
      const warning = style.getPropertyValue("--warning").trim() || "#98630f";

      const activeSeries = series.filter((s) => !hiddenIds[s.id]);
      const allValues = activeSeries.flatMap((s) =>
        s.data.filter((v): v is number => v !== null && v !== undefined),
      );
      const targetMax = Math.max(0, ...(targetLines ?? []).map((t) => t.value));
      const computedYMax = yMax ?? computeAreaScaleMax(Math.max(0, ...allValues, targetMax));

      const seriesOptions: echarts.SeriesOption[] = activeSeries.map((s, idx) => {
        const color = s.color ?? resolveToneColor(s.tone, idx, style);
        const isFirst = idx === 0;
        const markLines: Record<string, unknown>[] = [];
        if (isFirst && targetLines) {
          for (const tl of targetLines) {
            markLines.push({
              yAxis: tl.value,
              lineStyle: { color: warning, type: "dashed", width: 1.2 },
              label: {
                show: Boolean(tl.label),
                position: "insideEndTop",
                formatter: tl.label ?? "",
                color: warning,
                fontSize: 10,
              },
            });
          }
        }
        if (
          isFirst &&
          forecastSplitIndex !== null &&
          forecastSplitIndex !== undefined &&
          forecastSplitIndex >= 0 &&
          forecastSplitIndex < labels.length
        ) {
          markLines.push({
            xAxis: forecastSplitIndex,
            lineStyle: { color: muted, type: "dashed", width: 1.5 },
            label: {
              show: true,
              position: "insideStartTop",
              formatter: forecastLabel,
              color: muted,
              fontSize: 10,
            },
          });
        }

        return {
          id: s.id,
          name: s.name,
          type: "line",
          smooth: 0.2,
          showSymbol: false,
          symbolSize: 6,
          connectNulls: false,
          data: [...s.data],
          lineStyle: {
            color,
            width: 2,
            type: s.lineStyle ?? "solid",
          },
          itemStyle: { color },
          areaStyle: s.area
            ? {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: withColorAlpha(color, 0.22) },
                  { offset: 1, color: withColorAlpha(color, 0.02) },
                ]),
              }
            : undefined,
          markLine: markLines.length > 0 ? { symbol: ["none", "none"], silent: true, data: markLines } : undefined,
        };
      });

      const leftPad = chartWidth < 640 ? 40 : 48;
      const rightPad = chartWidth < 640 ? 12 : 16;

      return {
        animation: shouldAnimate,
        animationDuration: shouldAnimate ? 320 : 0,
        grid: { left: leftPad, right: rightPad, top: 18, bottom: 26 },
        tooltip: {
          trigger: "axis",
          backgroundColor: elevatedBg,
          borderColor: border,
          borderWidth: 1,
          padding: [8, 12],
          textStyle: {
            color: text,
            fontSize: 12,
            fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
          },
          formatter: (params: unknown) => {
            const list = Array.isArray(params) ? params : [params];
            const first = list[0] as { dataIndex?: number; axisValueLabel?: string } | undefined;
            const idx = first?.dataIndex ?? 0;
            const header = fullLabels?.[idx] ?? first?.axisValueLabel ?? labels[idx] ?? "";
            const rows = list
              .map((item) => {
                const entry = item as {
                  seriesName?: string;
                  value?: number | null;
                  color?: string;
                  seriesIndex?: number;
                };
                const ser = activeSeries[entry.seriesIndex ?? 0];
                const serUnit = ser?.unit ?? unit;
                const val =
                  entry.value !== null && entry.value !== undefined
                    ? `${Number(entry.value).toLocaleString("ru-RU", { maximumFractionDigits: 1 })}${serUnit ? ` ${serUnit}` : ""}`
                    : "—";
                return `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:3px;">
                  <span style="display:inline-flex;align-items:center;gap:6px;color:${muted};">
                    <span style="width:8px;height:8px;border-radius:999px;background:${entry.color ?? text};display:inline-block;"></span>
                    ${entry.seriesName ?? ""}
                  </span>
                  <strong style="font-variant-numeric:tabular-nums;">${val}</strong>
                </div>`;
              })
              .join("");
            return `<div style="font-weight:600;margin-bottom:4px;">${header}</div>${rows}`;
          },
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: labels as string[],
          axisLine: { lineStyle: { color: divider } },
          axisTick: { show: false },
          axisLabel: {
            color: muted,
            fontSize: 11,
            hideOverlap: true,
          },
        },
        yAxis: {
          type: "value",
          min: yMin,
          max: computedYMax,
          splitNumber: 4,
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: divider, type: "dashed" } },
          axisLabel: {
            color: muted,
            fontSize: 11,
            formatter: (v: number) => `${v}${unit ? ` ${unit}` : ""}`,
          },
        },
        series: seriesOptions,
      };
    },
  });

  return (
    <div className={cn("orbit-card flex flex-col gap-3 p-4", className)}>
      {(title || controls) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {title && <h3 className="text-sm font-semibold text-[var(--text)]">{title}</h3>}
          {controls && <div className="flex flex-wrap items-center gap-2">{controls}</div>}
        </div>
      )}

      {summaryStats}

      {series.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Легенда графика">
          {series.map((s, idx) => {
            const isHidden = Boolean(hiddenIds[s.id]);
            const fallbackPalette = ["#1677ff", "#1f8f54", "#d97706", "#c92c3b", "#0ea5e9", "#626c80"];
            const swatch = s.color ?? fallbackPalette[idx % fallbackPalette.length];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSeries(s.id)}
                aria-pressed={!isHidden}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-opacity",
                  "border-[var(--border)] bg-[var(--raised)] text-[var(--text)]",
                  isHidden && "opacity-45",
                )}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: swatch,
                    borderStyle: s.lineStyle === "dashed" ? "dashed" : "solid",
                  }}
                />
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center" style={{ height: resolvedHeight }}>
          <PageLoader />
        </div>
      ) : error ? (
        <ErrorState message="Ошибка загрузки графика" detail={error} onRetry={onRetry} />
      ) : !hasAnyPoint ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div ref={containerRef} style={{ height: resolvedHeight, width: "100%" }} />
      )}

      {footer}
    </div>
  );
}
