import * as echarts from "echarts";
import { useEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { useOptionalTheme } from "../theme/ThemeProvider";

export interface DonutSegment {
  id: string;
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  segments: readonly DonutSegment[];
  centerValue?: string;
  centerLabel?: string;
  height?: number;
  className?: string;
}

const DEFAULT_PALETTE = ["#1677FF", "#22C55E", "#F97316", "#8B5CF6", "#14B8A6", "#F43F5E"];

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
  height = 200,
  className,
}: DonutChartProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const themeCtx = useOptionalTheme();
  const resolvedTheme = themeCtx?.resolvedTheme ?? "light";

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const chart = echarts.init(el, undefined, { renderer: "svg" });

    const styles = getComputedStyle(document.documentElement);
    const textColor = styles.getPropertyValue("--text").trim() || "#101318";
    const mutedColor = styles.getPropertyValue("--muted").trim() || "#626c80";

    chart.setOption({
      tooltip: { trigger: "item", confine: true },
      series: [
        {
          type: "pie",
          radius: ["60%", "82%"],
          avoidLabelOverlap: true,
          label: { show: false },
          itemStyle: { borderRadius: 6, borderWidth: 2, borderColor: "transparent" },
          data: segments.map((seg, idx) => ({
            name: seg.label,
            value: seg.value,
            itemStyle: { color: seg.color ?? DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length] },
          })),
        },
      ],
      graphic: centerValue
        ? [
            {
              type: "text",
              left: "center",
              top: centerLabel ? "41%" : "45%",
              style: {
                text: centerValue,
                fill: textColor,
                fontSize: 20,
                fontWeight: 700,
                textAlign: "center",
              },
            },
            ...(centerLabel
              ? [
                  {
                    type: "text",
                    left: "center",
                    top: "56%",
                    style: {
                      text: centerLabel,
                      fill: mutedColor,
                      fontSize: 11,
                      textAlign: "center",
                    },
                  },
                ]
              : []),
          ]
        : [],
    });

    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [segments, centerValue, centerLabel, resolvedTheme]);

  return (
    <div className={cn("flex flex-col sm:flex-row items-center gap-4", className)}>
      <div ref={hostRef} style={{ height, width: height }} className="shrink-0" />
      <ul className="flex-1 min-w-0 w-full space-y-1.5 text-[13px]">
        {segments.map((seg, idx) => (
          <li key={seg.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color ?? DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length] }}
              />
              <span className="text-[var(--secondary)] truncate">{seg.label}</span>
            </span>
            <span className="font-semibold text-[var(--heading)] tabular-nums shrink-0">
              {seg.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
