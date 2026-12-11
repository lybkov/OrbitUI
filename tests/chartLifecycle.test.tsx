import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const echartsMocks = vi.hoisted(() => {
  const instances: Array<{
    setOption: ReturnType<typeof vi.fn>;
    resize: ReturnType<typeof vi.fn>;
    dispose: ReturnType<typeof vi.fn>;
    on: ReturnType<typeof vi.fn>;
  }> = [];
  const init = vi.fn(() => {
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
import { DonutChart } from "../src/components/DonutChart";

describe("OrbitUI Charts Lifecycle (AreaChart & DonutChart)", () => {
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

  it("AreaChart keeps single ECharts instance, skips identical redraws, disables re-animation, and preserves chart while loading", () => {
    const baseSeries = [
      { label: "10 дек", isoDate: "2026-12-10", value: 60 },
      { label: "11 дек", isoDate: "2026-12-11", value: 120 },
    ];
    const { rerender, unmount } = render(
      <AreaChart
        series={baseSeries}
        unit="мин"
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );

    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);
    expect(inst.setOption.mock.calls[0]?.[0]).toMatchObject({ animation: true });

    // Re-render with new array/object references but identical values -> no setOption, no dispose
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

    // Re-render with loading=true and existing series -> keeps chart mounted
    rerender(
      <AreaChart
        series={baseSeries}
        unit="мин"
        loading
        targetLine={{ value: 240, label: "Лимит: 240 мин" }}
      />,
    );
    expect(inst.dispose).not.toHaveBeenCalled();

    // Update data -> updates in-place with animation: false
    rerender(
      <AreaChart
        series={[...baseSeries, { label: "12 дек", isoDate: "2026-12-12", value: 180 }]}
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

    unmount();
    expect(inst.dispose).toHaveBeenCalledTimes(1);
  });

  it("AreaChart guards against 0x0 init, deduplicates ResizeObserver, and handles visibilitychange", () => {
    mockWidth = 0;
    mockHeight = 0;
    const series = [
      { label: "10 дек", isoDate: "2026-12-10", value: 60 },
      { label: "11 дек", isoDate: "2026-12-11", value: 120 },
    ];
    render(<AreaChart series={series} unit="мин" />);
    expect(echartsMocks.init).not.toHaveBeenCalled();

    mockWidth = 320;
    mockHeight = 168;
    act(() => {
      for (const cb of resizeCallbacks) {
        cb([{ contentRect: { width: 320, height: 168 } } as ResizeObserverEntry]);
      }
    });
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    // Duplicate resize with same rounded size -> ignored
    act(() => {
      for (const cb of resizeCallbacks) {
        cb([{ contentRect: { width: 320.2, height: 168.1 } } as ResizeObserverEntry]);
      }
    });
    expect(inst.resize).toHaveBeenCalledTimes(1);

    // Real resize -> resizes without dispose
    mockWidth = 640;
    mockHeight = 204;
    act(() => {
      for (const cb of resizeCallbacks) {
        cb([{ contentRect: { width: 640, height: 204 } } as ResizeObserverEntry]);
      }
    });
    expect(inst.resize).toHaveBeenCalledWith({ width: 640, height: 204 });
    expect(inst.dispose).not.toHaveBeenCalled();

    // Tab visibility restore triggers resize check without dispose
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(inst.dispose).not.toHaveBeenCalled();
  });

  it("DonutChart shares the same ECharts lifecycle guarantees", () => {
    const segs = [
      { id: "a", label: "Up", value: 8 },
      { id: "b", label: "Down", value: 2 },
    ];
    const { rerender, unmount } = render(
      <DonutChart segments={segs} centerValue="80%" centerLabel="Доступно" />,
    );

    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    const inst = echartsMocks.instances[0]!;
    expect(inst.setOption).toHaveBeenCalledTimes(1);

    // Identical segments with new array ref -> no setOption
    rerender(
      <DonutChart
        segments={segs.map((s) => ({ ...s }))}
        centerValue="80%"
        centerLabel="Доступно"
      />,
    );
    expect(inst.setOption).toHaveBeenCalledTimes(1);
    expect(inst.dispose).not.toHaveBeenCalled();

    // Updated segments -> no re-init, animation: false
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
    expect(echartsMocks.init).toHaveBeenCalledTimes(1);
    expect(inst.setOption).toHaveBeenCalledTimes(2);
    expect(inst.setOption.mock.calls[1]?.[0]).toMatchObject({
      animation: false,
      animationDuration: 0,
    });

    unmount();
    expect(inst.dispose).toHaveBeenCalledTimes(1);
  });
});
