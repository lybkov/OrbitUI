import { useCallback, useEffect, useState } from "react";
import { cn } from "../lib/cn";

export interface DebugLayoutBreakpoint {
  name: string;
  minWidth: number;
}

export interface DebugLayoutOverlayProps {
  enabled?: boolean;
  queryParam?: string;
  overflowThresholdPx?: number;
  breakpoints?: readonly DebugLayoutBreakpoint[];
}

const DEFAULT_BREAKPOINTS: readonly DebugLayoutBreakpoint[] = [
  { name: "xs", minWidth: 0 },
  { name: "sm", minWidth: 640 },
  { name: "md", minWidth: 768 },
  { name: "lg", minWidth: 1024 },
  { name: "xl", minWidth: 1280 },
  { name: "2xl", minWidth: 1536 },
];

function resolveBreakpoint(width: number, breakpoints: readonly DebugLayoutBreakpoint[]): string {
  let active = breakpoints[0]?.name ?? "xs";
  for (const bp of breakpoints) {
    if (width >= bp.minWidth) active = bp.name;
  }
  return active;
}

export function DebugLayoutOverlay({
  enabled = false,
  queryParam = "debug_layout=1",
  overflowThresholdPx = 1,
  breakpoints = DEFAULT_BREAKPOINTS,
}: DebugLayoutOverlayProps) {
  const [active, setActive] = useState<boolean>(() => {
    if (enabled) return true;
    if (typeof window !== "undefined" && queryParam) {
      return window.location.search.includes(queryParam);
    }
    return false;
  });

  useEffect(() => {
    if (enabled) setActive(true);
  }, [enabled]);

  const [showBounds, setShowBounds] = useState(false);
  const [scanOverflow, setScanOverflow] = useState(true);
  const [metrics, setMetrics] = useState({
    width: 0,
    height: 0,
    clientWidth: 0,
    scrollWidth: 0,
    breakpoint: "xs",
    overflowCount: 0,
  });
  const [hoverInfo, setHoverInfo] = useState<string>("Наведите на элемент...");

  const scan = useCallback(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const clientWidth = document.documentElement.clientWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    let overflowCount = 0;

    document.querySelectorAll("[data-orbit-debug-overflow='true']").forEach((el) => {
      el.removeAttribute("data-orbit-debug-overflow");
      (el as HTMLElement).style.outline = "";
    });

    if (scanOverflow) {
      document.querySelectorAll("body *").forEach((el) => {
        if (el.closest("[data-orbit-debug-overlay='true']")) return;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.right > clientWidth + overflowThresholdPx) {
          el.setAttribute("data-orbit-debug-overflow", "true");
          (el as HTMLElement).style.outline = "2px solid var(--danger, #c92c3b)";
          overflowCount += 1;
        }
      });
    }

    setMetrics({
      width,
      height,
      clientWidth,
      scrollWidth,
      breakpoint: resolveBreakpoint(width, breakpoints),
      overflowCount,
    });
  }, [breakpoints, overflowThresholdPx, scanOverflow]);

  useEffect(() => {
    if (!active) return;
    scan();

    const onResize = () => scan();
    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest("[data-orbit-debug-overlay='true']")) return;
      const rect = target.getBoundingClientRect();
      const cs = window.getComputedStyle(target);
      setHoverInfo(
        `${target.tagName.toLowerCase()} · ${Math.round(rect.width)}×${Math.round(rect.height)} · pad ${cs.padding} · mar ${cs.margin}`,
      );
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      document.querySelectorAll("[data-orbit-debug-overflow='true']").forEach((el) => {
        el.removeAttribute("data-orbit-debug-overflow");
        (el as HTMLElement).style.outline = "";
      });
    };
  }, [active, scan]);

  useEffect(() => {
    if (!active || !showBounds) return;
    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-orbit-debug-bounds", "true");
    styleEl.textContent =
      "body *:not([data-orbit-debug-overlay='true']):not([data-orbit-debug-overlay='true'] *) { outline: 1px dashed rgba(22, 119, 255, 0.4) !important; }";
    document.head.appendChild(styleEl);
    return () => {
      styleEl.remove();
    };
  }, [active, showBounds]);

  if (!active) return null;

  return (
    <aside
      data-orbit-debug-overlay="true"
      aria-label="DebugLayoutOverlay"
      className={cn(
        "orb:fixed orb:right-3 orb:bottom-3 orb:z-[99999] orb:w-[300px] orb:max-w-[calc(100vw-24px)]",
        "orb:rounded-[var(--r-md)] orb:border orb:border-[var(--border)] orb:bg-[var(--elevated-bg)]",
        "orb:p-3 orb:shadow-[var(--shadow-floating)] orb:text-[12px] orb:text-[var(--text)]",
      )}
    >
      <div className="orb:flex orb:items-center orb:justify-between orb:mb-2">
        <strong className="orb:text-[12px]">DebugLayoutOverlay (DEV)</strong>
        <span className="orb:font-mono orb:text-[var(--accent-ink)]">{metrics.breakpoint}</span>
      </div>
      <div className="orb:space-y-1 orb:font-mono orb:text-[11px] orb:text-[var(--secondary)]">
        <div className="orb:flex orb:justify-between">
          <span>Viewport</span>
          <span>
            {metrics.width} × {metrics.height}
          </span>
        </div>
        <div className="orb:flex orb:justify-between">
          <span>scroll / client W</span>
          <span>
            {metrics.scrollWidth} / {metrics.clientWidth}
          </span>
        </div>
        <div className="orb:flex orb:justify-between">
          <span>Overflow</span>
          <span className={metrics.overflowCount > 0 ? "orb:text-[var(--danger)] orb:font-semibold" : ""}>
            {metrics.overflowCount}
          </span>
        </div>
      </div>
      <div className="orb:flex orb:flex-wrap orb:gap-1.5 orb:my-2">
        <button
          type="button"
          onClick={() => setShowBounds((v) => !v)}
          className={cn(
            "orb:px-2 orb:py-1 orb:rounded-[var(--r-xs)] orb:border orb:border-[var(--border)] orb:text-[11px]",
            showBounds && "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]",
          )}
        >
          Границы
        </button>
        <button
          type="button"
          onClick={() => setScanOverflow((v) => !v)}
          className={cn(
            "orb:px-2 orb:py-1 orb:rounded-[var(--r-xs)] orb:border orb:border-[var(--border)] orb:text-[11px]",
            scanOverflow && "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]",
          )}
        >
          Overflow scan
        </button>
        <button
          type="button"
          onClick={() => setActive(false)}
          className="orb:ml-auto orb:px-2 orb:py-1 orb:rounded-[var(--r-xs)] orb:border orb:border-[var(--border)] orb:text-[11px]"
        >
          Закрыть
        </button>
      </div>
      <div className="orb:pt-1.5 orb:border-t orb:border-[var(--divider)] orb:font-mono orb:text-[11px] orb:text-[var(--muted)] orb:truncate">
        {hoverInfo}
      </div>
    </aside>
  );
}
