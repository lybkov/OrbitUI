import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const echartsMocks = vi.hoisted(() => {
  const instances: Array<{
    setOption: ReturnType<typeof vi.fn>;
    resize: ReturnType<typeof vi.fn>;
    dispose: ReturnType<typeof vi.fn>;
    on: ReturnType<typeof vi.fn>;
  }> = [];
  const init = vi.fn((_dom?: unknown, _theme?: unknown, _opts?: { renderer?: string; devicePixelRatio?: number }) => {
    const inst = {
      setOption: vi.fn(),
      resize: vi.fn(),
      dispose: vi.fn(),
      on: vi.fn(),
    };
    instances.push(inst);
    return inst;
  });
  return { instances, init };
});

vi.mock("echarts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("echarts")>();
  return {
    ...actual,
    init: echartsMocks.init,
  };
});

import { AreaChart } from "../src/components/AreaChart";
import { ChartFrame, computeAreaPointLabels } from "../src/components/ChartFrame";
import { DonutChart } from "../src/components/DonutChart";
import { OrbitProvider, useTheme } from "../src/index";

async function triggerResize(
  resizeCallbacks: Array<(entries: ResizeObserverEntry[]) => void>,
  width: number,
  height: number,
) {
  await act(async () => {
    for (const cb of resizeCallbacks) {
      cb([{ contentRect: { width, height } } as ResizeObserverEntry]);
    }
    await new Promise<void>((resolve) => {
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => resolve());
      } else {
        setTimeout(resolve, 0);
      }
    });
  });
}

describe("OrbitUI Charts Lifecycle (AreaChart, ChartFrame & DonutChart)", () => {
  let origClientWidth: PropertyDescriptor | undefined;
  let origClientHeight: PropertyDescriptor | undefined;
  let mockWidth = 360;
  let mockHeight = 168;
  let resizeCallbacks: Array<(entries: ResizeObserverEntry[]) => void> = [];
  const origRO = globalThis.ResizeObserver;

  beforeEach(() => {
    echartsMocks.init.mockClear();
    echartsMocks.instances.length = 0;
    mockWidth = 360;
    mockHeight = 168;
    resizeCallbacks = [];

    origClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
    origClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientHeight");
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get() {
        return mockWidth;
      },
    });
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get() {
        return mockHeight;
      },
    });

    globalThis.ResizeObserver = class MockResizeObserver {
      private cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
        resizeCallbacks.push((entries) => this.cb(entries, this));
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.ResizeObserver = origRO;
    if (origClientWidth) {
      Object.defineProperty(HTMLElement.prototype, "clientWidth", origClientWidth);
    }
    if (origClientHeight) {
      Object.defineProperty(HTMLElement.prototype, "clientHeight", origClientHeight);
    }
  });

  it("AreaChart uses CanvasRenderer, incremental notMerge:false updates, stable IDs, and handles shrinking/growing data", () => {
    const baseSeries = [
      { label: "10 дек", isoDate: "2026-12-10", value: 60 },
      { label: "11 дек", isoDate: "2026-12-11", value: 120 },
      { label: "12 дек", isoDate: "2026-12-12", value: 180 },
    ];
    const { rerender, unmount } = render(
      <AreaChart
        series={baseSeries}
        unit="мин"
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );

    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    expect(echartsMocks.init.mock.calls[0]?.[2]).toMatchObject({ renderer: "canvas" });

    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);
    expect(inst.setOption.mock.calls[0]?.[1]).toMatchObject({ notMerge: false });
    const firstOpt = inst.setOption.mock.calls[0]?.[0];
    expect(firstOpt).toMatchObject({
      animation: true,
      xAxis: { id: "x-main" },
      yAxis: { id: "y-main" },
    });
    expect(firstOpt.series[0]).toMatchObject({
      id: "area-main",
      smooth: 0.35,
      smoothMonotone: "x",
      lineStyle: { width: 3 },
    });
    expect(firstOpt.series[0].areaStyle.color).toBeDefined();

    // Identical data with new refs -> no setOption, no dispose
    rerender(
      <AreaChart
        series={baseSeries.map((p) => ({ ...p }))}
        unit="мин"
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    expect(inst.dispose).not.toHaveBeenCalled();
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    // Loading state with existing series keeps chart mounted
    rerender(
      <AreaChart
        series={baseSeries}
        unit="мин"
        loading
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );
    expect(inst.dispose).not.toHaveBeenCalled();

    // Shrink dataset to 1 point -> incremental update clears areaStyle via opacity:0
    rerender(
      <AreaChart
        series={[baseSeries[0]!]}
        unit="мин"
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    expect(inst.dispose).not.toHaveBeenCalled();
    expect(inst.setOption).toHaveBeenCalledTimes(2);
    expect(inst.setOption.mock.calls[1]?.[0]).toMatchObject({
      animation: false,
      animationDuration: 0,
    });
    expect(inst.setOption.mock.calls[1]?.[0].series[0].data).toHaveLength(1);
    expect(inst.setOption.mock.calls[1]?.[0].series[0].areaStyle).toEqual({ opacity: 0 });
    expect(inst.setOption.mock.calls[1]?.[1]).toMatchObject({ notMerge: false });

    // Grow dataset -> incremental update restores gradient areaStyle
    rerender(
      <AreaChart
        series={[...baseSeries, { label: "13 дек", isoDate: "2026-12-13", value: 210 }]}
        unit="мин"
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );
    expect(inst.setOption).toHaveBeenCalledTimes(3);
    expect(inst.setOption.mock.calls[2]?.[0].series[0].data).toHaveLength(4);
    expect(inst.setOption.mock.calls[2]?.[0].series[0].areaStyle.opacity).toBe(1);

    unmount();
    expect(inst.dispose).toHaveBeenCalledTimes(1);
  });

  it("AreaChart reacts to theme, accentColor, and animations changes without re-init", () => {
    const series = [
      { label: "10 дек", isoDate: "2026-12-10", value: 60 },
      { label: "11 дек", isoDate: "2026-12-11", value: 120 },
    ];
    let themeApi: ReturnType<typeof useTheme> | null = null;
    function Harness() {
      themeApi = useTheme();
      return <AreaChart series={series} unit="мин" />;
    }
    render(
      <OrbitProvider defaultTheme="light" defaultAccentColor="blue" defaultAnimations={true}>
        <Harness />
      </OrbitProvider>,
    );
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    act(() => themeApi!.setTheme("dark"));
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    expect(inst.setOption).toHaveBeenCalledTimes(2);

    act(() => themeApi!.setAccentColor("#10b981"));
    expect(inst.setOption).toHaveBeenCalledTimes(3);

    act(() => themeApi!.setAnimations(false));
    expect(inst.setOption).toHaveBeenCalledTimes(4);
    expect(inst.dispose).not.toHaveBeenCalled();
  });

  it("AreaChart guards against 0-height fallback init, handles temporary hiding, deduplicates ResizeObserver, and checks visibilitychange", async () => {
    // Even if width > 0 and height === 0, must NOT init using fallbackHeight
    mockWidth = 360;
    mockHeight = 0;
    const series = [
      { label: "10 дек", isoDate: "2026-12-10", value: 60 },
      { label: "11 дек", isoDate: "2026-12-11", value: 120 },
    ];
    const { rerender } = render(<AreaChart series={series} unit="мин" />);
    expect(echartsMocks.init).not.toHaveBeenCalled();

    // Valid dimensions appear -> initializes once
    mockWidth = 320;
    mockHeight = 168;
    await triggerResize(resizeCallbacks, 320, 168);
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);
    expect(inst.resize).toHaveBeenCalledTimes(1);

    // Same rounded size -> no resize()
    await triggerResize(resizeCallbacks, 320.2, 168.1);
    expect(inst.resize).toHaveBeenCalledTimes(1);

    // Temporarily hidden (0x0) -> no dispose, no resize(0,0)
    mockWidth = 0;
    mockHeight = 0;
    await triggerResize(resizeCallbacks, 0, 0);
    expect(inst.dispose).not.toHaveBeenCalled();
    expect(inst.resize).toHaveBeenCalledTimes(1);

    // Data updated while hidden, then restored -> applies latest data without re-init
    rerender(
      <AreaChart
        series={[...series, { label: "12 дек", isoDate: "2026-12-12", value: 190 }]}
        unit="мин"
      />,
    );
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    mockWidth = 640;
    mockHeight = 204;
    await triggerResize(resizeCallbacks, 640, 204);
    await waitFor(() => expect(inst.resize).toHaveBeenCalledWith({ width: 640, height: 204 }));
    expect(inst.setOption).toHaveBeenCalledTimes(2);
    expect(inst.dispose).not.toHaveBeenCalled();

    // Tab visibility restore with unchanged size -> no unnecessary resize()
    const resizeCountBeforeVis = inst.resize.mock.calls.length;
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(inst.resize).toHaveBeenCalledTimes(resizeCountBeforeVis);
    expect(inst.dispose).not.toHaveBeenCalled();
  });

  it("DonutChart and BarChart keep SVG renderer and avoid setOption on resize", async () => {
    const segs = [
      { id: "a", label: "Up", value: 8 },
      { id: "b", label: "Down", value: 2 },
    ];
    const { rerender, unmount } = render(
      <DonutChart segments={segs} centerValue="80%" centerLabel="Доступно" />,
    );

    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    expect(echartsMocks.init.mock.calls[0]?.[2]).toMatchObject({ renderer: "svg" });
    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    // Resize does not trigger setOption for DonutChart
    mockWidth = 240;
    mockHeight = 240;
    await triggerResize(resizeCallbacks, 240, 240);
    expect(inst.resize).toHaveBeenCalledWith({ width: 240, height: 240 });
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    // Identical segments -> no setOption
    rerender(
      <DonutChart
        segments={segs.map((s) => ({ ...s }))}
        centerValue="80%"
        centerLabel="Доступно"
      />,
    );
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    // Updated segments -> incremental update, animation: false
    rerender(
      <DonutChart
        segments={[
          { id: "a", label: "Up", value: 9 },
          { id: "b", label: "Down", value: 1 },
        ]}
        centerValue="90%"
        centerLabel="Доступно"
      />,
    );
    expect(inst.setOption).toHaveBeenCalledTimes(2);
    expect(inst.setOption.mock.calls[1]?.[0]).toMatchObject({
      animation: false,
      animationDuration: 0,
    });
    unmount();
    expect(inst.dispose).toHaveBeenCalledTimes(1);

    // BarChart keeps SVG renderer
    render(
      <ChartFrame
        type="bar"
        series={[
          { label: "10 дек", value: 60 },
          { label: "11 дек", value: 120 },
        ]}
      />,
    );
    expect(echartsMocks.init).toHaveBeenCalledTimes(2);
    expect(echartsMocks.init.mock.calls[1]?.[2]).toMatchObject({ renderer: "svg" });
  });

  it("computeAreaPointLabels prevents point labels from crossing the horizontal limit line on mobile", () => {
    // Point at 235 clears targetLine at 240 by shifting upward (step 1: offset [0, -12])
    // Point at 225 cannot clear targetLine from above with >= 8px gap, so it flips below (step 2: bottom)
    const labels = computeAreaPointLabels(
      [
        { label: "1", value: 100 },
        { label: "2", value: 235 },
        { label: "3", value: 225 },
        { label: "4", value: 120 },
      ],
      {
        chartWidth: 340,
        chartHeight: 168,
        yMin: 0,
        yMax: 300,
        variant: "glass",
        targetLine: { value: 240, label: "Лимит: 240 мин" },
      },
    );
    expect(labels[1]).toMatchObject({ show: true, position: "top", offset: [0, -12] });
    expect(labels[2]).toMatchObject({ show: true, position: "bottom" });
  });
});
