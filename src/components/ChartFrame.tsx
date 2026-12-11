import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { useOptionalTheme } from "../theme/ThemeProvider";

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
  targetLine?: ChartTargetLine | null;
  summaryLabel?: string;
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
  height = 220,
  yMin,
  yMax,
  yInterval,
  type = "area",
  targetLine,
  summaryLabel,
  onPointClick,
  className,
}: ChartFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onPointClickRef = useRef(onPointClick);
  onPointClickRef.current = onPointClick;
  const themeCtx = useOptionalTheme();
  const resolvedTheme = themeCtx?.resolvedTheme ?? "light";
  const accentColor = themeCtx?.accentColor ?? null;
  const animations = themeCtx?.animations ?? true;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let disposed = false;
    let chart: import("echarts").ECharts | null = null;
    let ro: ResizeObserver | null = null;

    const reducedMotion =
      !animations ||
      (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    const style = getComputedStyle(document.documentElement);
    const accent = style.getPropertyValue("--accent").trim() || "#1677ff";
    const accentInk = style.getPropertyValue("--accent-ink").trim() || "#0756bf";
    const danger = style.getPropertyValue("--danger").trim() || "#c92c3b";
    const warning = style.getPropertyValue("--warning").trim() || "#98630f";
    const muted = style.getPropertyValue("--muted").trim() || "#626c80";
    const divider = style.getPropertyValue("--divider").trim() || "#e1e4ec";
    const raised = style.getPropertyValue("--raised").trim() || "#f7f8fb";
    const text = style.getPropertyValue("--text").trim() || "#101318";
    const border = style.getPropertyValue("--border").trim() || "#d9dde6";

    void import("echarts")
      .then((echarts) => {
        if (disposed || !el) return;
        chart = echarts.init(el, undefined, { renderer: "svg" });

        const labels = series.map((p) => p.label);
        const values = series.map((p) => p.value);
        const lastValidIndex = (() => {
          for (let i = values.length - 1; i >= 0; i -= 1) {
            if (values[i] !== null && values[i] !== undefined) return i;
          }
          return -1;
        })();

        const hasVaryingLimits =
          type === "bar" &&
          series.some((p) => p.limitValue !== undefined) &&
          new Set(series.map((p) => p.limitValue).filter((v) => v !== undefined)).size > 1;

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
            : undefined;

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

        const seriesList: import("echarts").SeriesOption[] =
          type === "bar"
            ? [
                {
                  type: "bar",
                  data: barData,
                  barMaxWidth: 28,
                  markLine: markLineOption,
                },
                {
                  type: "scatter",
                  data: baselineMarkers,
                  silent: false,
                  z: 5,
                },
                ...(hasVaryingLimits
                  ? [
                      {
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
                  type: "line",
                  data: values.map((v, idx) =>
                    idx === lastValidIndex && v !== null
                      ? {
                          value: v,
                          symbol: "circle",
                          symbolSize: 8,
                          itemStyle: {
                            color: accent,
                            borderColor: raised,
                            borderWidth: 2,
                          },
                        }
                      : v,
                  ),
                  smooth: false,
                  connectNulls: false,
                  showSymbol: true,
                  symbolSize: 0,
                  lineStyle: { color: accent, width: 3 },
                  itemStyle: { color: accent },
                  areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                      {
                        offset: 0,
                        color:
                          resolvedTheme === "dark"
                            ? "rgba(85,149,255,0.20)"
                            : "rgba(22,119,255,0.16)",
                      },
                      { offset: 1, color: "rgba(22,119,255,0)" },
                    ]),
                  },
                  markLine: markLineOption,
                },
              ];

        const maxSeriesVal = Math.max(
          0,
          ...values.filter((v): v is number => v !== null && v !== undefined),
          ...series.map((p) => p.limitValue ?? 0),
          targetLine?.value ?? 0,
        );
        const computedYMax = yMax ?? (maxSeriesVal > 0 ? Math.ceil(maxSeriesVal * 1.15) : 60);

        chart.setOption({
          animation: !reducedMotion,
          animationDuration: reducedMotion ? 0 : 280,
          grid: {
            left: 44,
            right: 16,
            top: 22,
            bottom: 28,
          },
          tooltip: {
            trigger: "axis",
            axisPointer: { type: type === "bar" ? "shadow" : "line" },
            backgroundColor: raised,
            borderColor: border,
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
              const point = idx >= 0 ? series[idx] : undefined;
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
            type: "value",
            min: yMin ?? 0,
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
              fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
              formatter: (val: number) => new Intl.NumberFormat("ru-RU").format(val),
            },
          },
          series: seriesList,
        });

        chart.on("click", (params: { dataIndex?: number }) => {
          const idx = params.dataIndex;
          if (typeof idx === "number" && idx >= 0 && idx < series.length) {
            const pt = series[idx];
            if (pt) onPointClickRef.current?.(pt, idx);
          }
        });

        if (typeof ResizeObserver === "function") {
          ro = new ResizeObserver(() => {
            chart?.resize();
          });
          ro.observe(el);
        }
      })
      .catch(() => {
        // Fallback handled silently in test/jsdom environments
      });

    return () => {
      disposed = true;
      ro?.disconnect();
      chart?.dispose();
    };
  }, [series, unit, yMin, yMax, yInterval, type, targetLine, resolvedTheme, accentColor, animations]);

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

      <div
        ref={containerRef}
        style={{ height: `${height}px` }}
        className="orb:w-full orb:min-w-0"
        role="img"
        aria-label={
          summaryLabel ??
          `${title ?? "График"}${latestPoint ? `: последнее значение ${latestPoint.value}${unit ? ` ${unit}` : ""} (${latestPoint.label})` : ""}`
        }
      />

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
