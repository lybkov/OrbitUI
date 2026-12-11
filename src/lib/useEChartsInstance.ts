import * as echarts from "echarts";
import { useCallback, useEffect, useRef } from "react";

export type EChartsRendererType = "canvas" | "svg";

interface UseEChartsInstanceOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  renderer?: EChartsRendererType;
  fallbackHeight?: number;
  animationsEnabled?: boolean;
  getSignature: (width: number, height: number) => string;
  getReplaceMerge?: () => string[] | undefined;
  buildOption: (ctx: {
    width: number;
    height: number;
    shouldAnimate: boolean;
  }) => echarts.EChartsOption;
  onInit?: (chart: echarts.ECharts) => void;
  deps: readonly unknown[];
}

function measureContainer(el: HTMLElement): { width: number; height: number } {
  return {
    width: Math.round(el.clientWidth),
    height: Math.round(el.clientHeight),
  };
}

export function useEChartsInstance({
  containerRef,
  active,
  renderer = "svg",
  animationsEnabled = true,
  getSignature,
  getReplaceMerge,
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
    renderer,
    animationsEnabled,
    getSignature,
    getReplaceMerge,
    buildOption,
    onInit,
  });
  latestRef.current = {
    active,
    renderer,
    animationsEnabled,
    getSignature,
    getReplaceMerge,
    buildOption,
    onInit,
  };

  const syncChart = useCallback(() => {
    const el = containerRef.current;
    const {
      active: isActive,
      renderer: rendererMode,
      animationsEnabled: anim,
      getSignature: sigFn,
      getReplaceMerge: replaceMergeFn,
      buildOption: optFn,
      onInit: initCb,
    } = latestRef.current;
    if (!el || !isActive) return;

    const { width, height } = measureContainer(el);
    if (width <= 0 || height <= 0) return;

    let instance = chartRef.current;
    if (!instance) {
      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      instance = echarts.init(el, undefined, {
        renderer: rendererMode,
        ...(rendererMode === "canvas" ? { devicePixelRatio: dpr } : {}),
      });
      chartRef.current = instance;
      initCb?.(instance);
    }

    if (lastSizeRef.current.width !== width || lastSizeRef.current.height !== height) {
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

    const replaceMerge = replaceMergeFn?.();
    instance.setOption(optFn({ width, height, shouldAnimate }), {
      notMerge: false,
      lazyUpdate: false,
      ...(replaceMerge && replaceMerge.length > 0 ? { replaceMerge } : {}),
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

    syncChart();

    let rafId: number | null = null;
    const scheduleSync = () => {
      if (rafId !== null) return;
      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          syncChart();
        });
      } else {
        syncChart();
      }
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver(() => {
        scheduleSync();
      });
      observer.observe(el);
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncChart();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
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
    syncChart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
