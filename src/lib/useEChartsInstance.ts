import * as echarts from "echarts";
import { useCallback, useEffect, useRef } from "react";

interface UseEChartsInstanceOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  fallbackHeight: number;
  animationsEnabled?: boolean;
  getSignature: (width: number, height: number) => string;
  buildOption: (ctx: {
    width: number;
    height: number;
    shouldAnimate: boolean;
  }) => echarts.EChartsOption;
  onInit?: (chart: echarts.ECharts) => void;
  deps: readonly unknown[];
}

export function useEChartsInstance({
  containerRef,
  active,
  fallbackHeight,
  animationsEnabled = true,
  getSignature,
  buildOption,
  onInit,
  deps,
}: UseEChartsInstanceOptions): void {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const lastSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const lastSignatureRef = useRef<string | null>(null);
  const hasAnimatedRef = useRef(false);

  const latestRef = useRef({
    active,
    fallbackHeight,
    animationsEnabled,
    getSignature,
    buildOption,
    onInit,
  });
  latestRef.current = {
    active,
    fallbackHeight,
    animationsEnabled,
    getSignature,
    buildOption,
    onInit,
  };

  const syncChart = useCallback((forceResize: boolean) => {
    const el = containerRef.current;
    const {
      active: isActive,
      fallbackHeight: fbH,
      animationsEnabled: anim,
      getSignature: sigFn,
      buildOption: optFn,
      onInit: initCb,
    } = latestRef.current;
    if (!el || !isActive) return;

    const rawW = el.clientWidth;
    const rawH = el.clientHeight || fbH;
    if (rawW <= 0 || rawH <= 0) return;

    const width = Math.round(rawW);
    const height = Math.round(rawH);

    let instance = chartRef.current;
    if (!instance) {
      instance = echarts.init(el, undefined, { renderer: "svg" });
      chartRef.current = instance;
      initCb?.(instance);
    }

    if (
      forceResize ||
      lastSizeRef.current.width !== width ||
      lastSizeRef.current.height !== height
    ) {
      lastSizeRef.current = { width, height };
      instance.resize({ width, height });
    }

    const sig = sigFn(width, height);
    if (sig === lastSignatureRef.current) return;
    lastSignatureRef.current = sig;

    const reducedMotion =
      !anim ||
      (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const shouldAnimate = !reducedMotion && !hasAnimatedRef.current;
    hasAnimatedRef.current = true;

    instance.setOption(optFn({ width, height, shouldAnimate }), {
      notMerge: true,
      lazyUpdate: false,
    });
  }, [containerRef]);

  useEffect(() => {
    if (!active) {
      if (chartRef.current) {
        chartRef.current.dispose();
        chartRef.current = null;
      }
      lastSignatureRef.current = null;
      lastSizeRef.current = { width: 0, height: 0 };
      hasAnimatedRef.current = false;
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    syncChart(false);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        const nextW = Math.round(entry ? entry.contentRect.width : el.clientWidth);
        const nextH = Math.round(
          entry && entry.contentRect.height > 0
            ? entry.contentRect.height
            : el.clientHeight || latestRef.current.fallbackHeight,
        );
        if (nextW <= 0 || nextH <= 0) return;
        if (
          lastSizeRef.current.width === nextW &&
          lastSizeRef.current.height === nextH &&
          chartRef.current
        ) {
          return;
        }
        syncChart(true);
      });
      observer.observe(el);
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncChart(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer?.disconnect();
      if (chartRef.current) {
        chartRef.current.dispose();
        chartRef.current = null;
      }
      lastSignatureRef.current = null;
      lastSizeRef.current = { width: 0, height: 0 };
      hasAnimatedRef.current = false;
    };
  }, [active, containerRef, syncChart]);

  useEffect(() => {
    syncChart(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
