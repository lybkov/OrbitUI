import { useRef } from "react";
import { cn } from "../lib/cn";
import { useEChartsInstance } from "../lib/useEChartsInstance";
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
  const animations = themeCtx?.animations ?? true;

  useEChartsInstance({
    containerRef: hostRef,
    active: true,
    fallbackHeight: height,
    animationsEnabled: animations,
    getSignature: (w, h) =>
      JSON.stringify({
        width: w,
        height: h,
        resolvedTheme,
        centerValue: centerValue ?? null,
        centerLabel: centerLabel ?? null,
        segments: segments.map((s) => [s.id, s.label, s.value, s.color ?? null]),
      }),
    buildOption: ({ shouldAnimate }) => {
      const styles = getComputedStyle(document.documentElement);
      const textColor = styles.getPropertyValue("--text").trim() || "#101318";
      const mutedColor = styles.getPropertyValue("--muted").trim() || "#626c80";

      return {
        animation: shouldAnimate,
        animationDuration: shouldAnimate ? 280 : 0,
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
      };
    },
    deps: [segments, centerValue, centerLabel, resolvedTheme, animations, height],
  });

  return (
    <div className={cn("orb:flex orb:flex-col orb:sm:flex-row orb:items-center orb:gap-4", className)}>
      <div ref={hostRef} style={{ height, width: height }} className="orb:shrink-0" />
      <ul className="orb:flex-1 orb:min-w-0 orb:w-full orb:space-y-1.5 orb:text-[13px]">
        {segments.map((seg, idx) => (
          <li key={seg.id} className="orb:flex orb:items-center orb:justify-between orb:gap-2">
            <span className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
              <span
                aria-hidden="true"
                className="orb:w-2.5 orb:h-2.5 orb:rounded-full orb:shrink-0"
                style={{ backgroundColor: seg.color ?? DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length] }}
              />
              <span className="orb:text-[var(--secondary)] orb:truncate">{seg.label}</span>
            </span>
            <span className="orb:font-semibold orb:text-[var(--heading)] tabular-nums orb:shrink-0">
              {seg.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
