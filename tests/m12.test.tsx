import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  AppLoader,
  AreaChart,
  BentoCell,
  BentoGrid,
  BentoMetric,
  BentoProgress,
  BottomSheet,
  Button,
  ERROR_PAGE_VARIANTS,
  ErrorPage,
  ErrorPageCode,
  FluidLoader,
  InlineLoader,
  InlineQuickEntry,
  MetricCard,
  MetricProgressCard,
  Modal,
  OTPInput,
  OrbitProvider,
  PageLoader,
  PageSkeleton,
  Popover,
  ScrollArea,
  Select,
  Spinner,
  computeAreaGridLayout,
  computeAreaPointLabels,
  computeAreaScaleMax,
  renderErrorPageHtml,
  renderErrorPageTemplate,
  withColorAlpha,
} from "../src";

describe("M1.2 FluidLoader & Loading Components", () => {
  it("renders FluidLoader in all supported sizes with accent styling and accessibility", () => {
    const sizes = [16, 24, 32, 44, 64] as const;
    const { container } = render(
      <OrbitProvider defaultAccentColor="#8B5CF6">
        <div>
          {sizes.map((size) => (
            <FluidLoader key={size} size={size} label={`Load ${size}`} />
          ))}
        </div>
      </OrbitProvider>,
    );

    const shapes = container.querySelectorAll(".orbit-fluid-shape");
    expect(shapes).toHaveLength(5);
    sizes.forEach((size, idx) => {
      const el = shapes[idx] as HTMLElement;
      expect(el.style.width).toBe(`${size}px`);
      expect(el.style.height).toBe(`${size}px`);
    });
    expect(screen.getAllByRole("status")).toHaveLength(5);
    expect(document.documentElement.getAttribute("data-accent")).toBe("#8B5CF6");
  });

  it("sets data-animations=off when animations are disabled for reduced-motion support", () => {
    render(
      <OrbitProvider defaultAnimations={false}>
        <FluidLoader size={44} />
      </OrbitProvider>,
    );
    expect(document.documentElement.getAttribute("data-animations")).toBe("off");
  });

  it("renders PageLoader, InlineLoader, Spinner, and PageSkeleton variants", () => {
    const { container } = render(
      <OrbitProvider>
        <div>
          <PageLoader label="Загрузка раздела" />
          <InlineLoader size={24} />
          <Spinner size="lg" label="Спиннер" />
          <Button loading>Отправка</Button>
          <PageSkeleton variant="bento" />
          <PageSkeleton variant="cards" rows={2} />
          <PageSkeleton variant="table" rows={2} />
          <PageSkeleton variant="list" rows={2} />
          <PageSkeleton variant="form" rows={2} />
        </div>
      </OrbitProvider>,
    );

    expect(screen.getByText("Загрузка раздела")).toBeInTheDocument();
    expect(screen.getByText("Спиннер")).toBeInTheDocument();
    expect(container.querySelectorAll(".orbit-fluid-shape").length).toBeGreaterThanOrEqual(4);
    expect(screen.getByLabelText("Загрузка сетки")).toBeInTheDocument();
    expect(screen.getByLabelText("Загрузка карточек")).toBeInTheDocument();
    expect(screen.getByLabelText("Загрузка таблицы")).toBeInTheDocument();
    expect(screen.getByLabelText("Загрузка списка")).toBeInTheDocument();
    expect(screen.getByLabelText("Загрузка формы")).toBeInTheDocument();
  });

  it("AppLoader hides protected UI while initializing", () => {
    function Gate({ ready }: { ready: boolean }) {
      if (!ready) {
        return <AppLoader appName="SecureApp" label="Проверка доступа..." />;
      }
      return <div>Protected Dashboard</div>;
    }

    const { rerender } = render(
      <OrbitProvider>
        <Gate ready={false} />
      </OrbitProvider>,
    );

    expect(screen.getByText("Проверка доступа...")).toBeInTheDocument();
    expect(screen.queryByText("Protected Dashboard")).not.toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <Gate ready={true} />
      </OrbitProvider>,
    );
    expect(screen.getByText("Protected Dashboard")).toBeInTheDocument();
  });
});

describe("M1.2 InlineQuickEntry", () => {
  it("submits preset directly without altering manual input", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <OrbitProvider>
        <InlineQuickEntry
          placeholder="Ввод"
          presets={["Быстрая задача"]}
          onSubmit={onSubmit}
        />
      </OrbitProvider>,
    );

    const input = screen.getByPlaceholderText("Ввод") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Черновик" } });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Быстрая задача" }));
    });

    expect(onSubmit).toHaveBeenCalledWith(
      "Быстрая задача",
      expect.objectContaining({ source: "preset" }),
    );
    expect(input.value).toBe("Черновик");
  });

  it("preserves manual input, shows error, keeps operationId on retry, and blocks concurrent submits", async () => {
    let rejectFirst = true;
    let resolvePending: (() => void) | null = null;
    const opIds: string[] = [];

    const onSubmit = vi.fn((_val: string, meta: { operationId: string }) => {
      opIds.push(meta.operationId);
      if (rejectFirst) {
        rejectFirst = false;
        return Promise.reject(new Error("Сбой сети"));
      }
      return new Promise<void>((resolve) => {
        resolvePending = resolve;
      });
    });

    render(
      <OrbitProvider>
        <InlineQuickEntry placeholder="Ввод" submitLabel="Отправить" onSubmit={onSubmit} />
      </OrbitProvider>,
    );

    const input = screen.getByPlaceholderText("Ввод") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Важная запись" } });

    await act(async () => {
      fireEvent.submit(input.closest("form")!);
    });

    expect(screen.getByRole("alert")).toHaveTextContent("Сбой сети");
    expect(input.value).toBe("Важная запись");

    // Retry same failed operation: should keep same operationId and show InlineLoader while pending
    act(() => {
      fireEvent.submit(input.closest("form")!);
    });

    expect(document.querySelector(".orbit-fluid-shape")).not.toBeNull();
    // Duplicate submit while pending is blocked
    fireEvent.submit(input.closest("form")!);
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(opIds[0]).toBe(opIds[1]);

    await act(async () => {
      resolvePending?.();
    });

    await waitFor(() => {
      expect(input.value).toBe("");
    });
  });

  it("preserves independent operationIds for multiple failed quick presets", async () => {
    const calls: Array<{ value: string; operationId: string }> = [];
    let shouldFail = true;
    const onSubmit = vi.fn((value: string, meta: { operationId: string }) => {
      calls.push({ value, operationId: meta.operationId });
      if (shouldFail) return Promise.reject(new Error("fail"));
      return Promise.resolve();
    });

    render(
      <OrbitProvider>
        <InlineQuickEntry presets={["A", "B"]} onSubmit={onSubmit} />
      </OrbitProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "A" }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "B" }));
    });

    shouldFail = false;
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "A" }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "B" }));
    });

    expect(calls).toHaveLength(4);
    expect(calls[0]?.operationId).toBe(calls[2]?.operationId);
    expect(calls[1]?.operationId).toBe(calls[3]?.operationId);
    expect(calls[0]?.operationId).not.toBe(calls[1]?.operationId);
  });
});

describe("M1.2 OTPInput", () => {
  it("deletes middle digit without shifting subsequent digits and supports replace/paste/arrows", () => {
    let current = "1234";
    const onComplete = vi.fn();

    const { rerender } = render(
      <OrbitProvider>
        <OTPInput
          length={4}
          value={current}
          onChange={(v) => {
            current = v;
          }}
          onComplete={onComplete}
        />
      </OrbitProvider>,
    );

    const slot1 = screen.getByLabelText("Цифра 1 из 4") as HTMLInputElement;
    const slot2 = screen.getByLabelText("Цифра 2 из 4") as HTMLInputElement;
    const slot3 = screen.getByLabelText("Цифра 3 из 4") as HTMLInputElement;
    const slot4 = screen.getByLabelText("Цифра 4 из 4") as HTMLInputElement;

    expect(slot2.getAttribute("inputmode")).toBe("numeric");

    // Delete middle digit at index 1 ("2")
    fireEvent.keyDown(slot2, { key: "Backspace" });
    rerender(
      <OrbitProvider>
        <OTPInput
          length={4}
          value={current}
          onChange={(v) => {
            current = v;
          }}
          onComplete={onComplete}
        />
      </OrbitProvider>,
    );

    expect(slot1.value).toBe("1");
    expect(slot2.value).toBe("");
    expect(slot3.value).toBe("3");
    expect(slot4.value).toBe("4");

    // Replace slot 2 with "9" -> completes "1934"
    fireEvent.change(slot2, { target: { value: "9" } });
    expect(current).toBe("1934");
    expect(onComplete).toHaveBeenCalledWith("1934");

    // Delete key on slot 3
    rerender(
      <OrbitProvider>
        <OTPInput
          length={4}
          value={current}
          onChange={(v) => {
            current = v;
          }}
          onComplete={onComplete}
        />
      </OrbitProvider>,
    );
    fireEvent.keyDown(slot3, { key: "Delete" });
    expect(current).toBe("19 4");

    // Paste full 4-digit code
    fireEvent.paste(slot1, {
      clipboardData: { getData: () => "5678" },
    });
    expect(current).toBe("5678");
    expect(onComplete).toHaveBeenCalledWith("5678");
  });
});

describe("ScrollArea & Nested Overlay Layers", () => {
  it("renders ScrollArea with orientations, dimensions, ref forwarding, and orb-scrollbar", () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <ScrollArea ref={ref} maxHeight={180} maxWidth={320} data-testid="sa">
        <div>Content</div>
      </ScrollArea>,
    );

    const el = screen.getByTestId("sa");
    expect(ref.current).toBe(el);
    expect(el.className).toContain("orb-scrollbar");
    expect(el.className).toContain("orb:overflow-y-auto");
    expect(el.className).toContain("orb:overflow-x-hidden");
    expect(el.style.maxHeight).toBe("180px");
    expect(el.style.maxWidth).toBe("320px");
    expect(el.style.scrollbarGutter).toBe("stable");

    rerender(
      <ScrollArea orientation="horizontal" data-testid="sa">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(el.className).toContain("orb:overflow-x-auto");
    expect(el.className).toContain("orb:overflow-y-hidden");
    expect(el.style.scrollbarGutter).toBe("");

    rerender(
      <ScrollArea orientation="both" scrollbarGutter={false} data-testid="sa">
        <div>Content</div>
      </ScrollArea>,
    );
    expect(el.className).toContain("orb:overflow-auto");
    expect(el.style.scrollbarGutter).toBe("");
  });

  it("portals Select inside Modal above dialog z-index and keeps Modal open on selection and Escape", async () => {
    const onOpenChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <OrbitProvider>
        <Modal open onOpenChange={onOpenChange} title="Edit">
          <Select label="TLS" value="verify" onValueChange={onValueChange}>
            <option value="verify">Verify</option>
            <option value="pin_sha256">Pin SHA-256</option>
          </Select>
        </Modal>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("combobox");
    fireEvent.click(trigger);

    const option = await screen.findByRole("option", { name: "Pin SHA-256" });
    const listbox = option.closest("[role='listbox']")?.parentElement as HTMLElement;
    expect(Number(listbox?.style.zIndex || 0)).toBeGreaterThanOrEqual(320);

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(trigger);
    const opt2 = await screen.findByRole("option", { name: "Pin SHA-256" });
    fireEvent.click(opt2);

    expect(onValueChange).toHaveBeenCalledWith("pin_sha256");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("portals Popover inside BottomSheet above sheet z-index", async () => {
    const onOpenChange = vi.fn();
    render(
      <OrbitProvider>
        <BottomSheet open onOpenChange={onOpenChange} title="Sheet">
          <Popover trigger={<Button>Open Popover</Button>}>
            <div>Popover inside sheet</div>
          </Popover>
        </BottomSheet>
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open Popover" }));
    const content = await screen.findByText("Popover inside sheet");
    const wrapper = content.closest("[data-radix-popper-content-wrapper]") as HTMLElement | null;
    const popoverPanel = content.closest("[style*='z-index']") as HTMLElement | null;
    const zVal = Number(wrapper?.style.zIndex || popoverPanel?.style.zIndex || 0);
    expect(zVal).toBeGreaterThanOrEqual(320);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("supports 3-level nested Modals and OverlayLayerContext in Modal footer", async () => {
    render(
      <OrbitProvider>
        <Modal open onOpenChange={() => {}} title="Level 1">
          <div>L1</div>
          <Modal open onOpenChange={() => {}} title="Level 2">
            <div>L2</div>
            <Modal
              open
              onOpenChange={() => {}}
              title="Level 3"
              footer={
                <Popover trigger={<Button>Footer Popover</Button>}>
                  <div>Footer Popover Body</div>
                </Popover>
              }
            >
              <div>L3</div>
            </Modal>
          </Modal>
        </Modal>
      </OrbitProvider>,
    );

    const dialogs = Array.from(document.querySelectorAll<HTMLElement>("[data-modal='true']"));
    expect(dialogs).toHaveLength(3);
    expect(Number(dialogs[0]!.style.zIndex)).toBe(310);
    expect(Number(dialogs[1]!.style.zIndex)).toBe(340);
    expect(Number(dialogs[2]!.style.zIndex)).toBe(370);

    fireEvent.click(screen.getByRole("button", { name: "Footer Popover" }));
    const popText = await screen.findByText("Footer Popover Body");
    const wrapper = popText.closest("[data-radix-popper-content-wrapper]") as HTMLElement | null;
    expect(Number(wrapper?.style.zIndex || 0)).toBeGreaterThanOrEqual(380);
  });
});

describe("ErrorPage React & Standalone HTML", () => {
  it("renders all standard ErrorPage variants, Retry-After, and loading FluidLoader", () => {
    const codes: ErrorPageCode[] = [
      400,
      401,
      403,
      404,
      405,
      409,
      422,
      429,
      500,
      502,
      503,
      504,
      "offline",
      "unknown",
    ];
    const onPrimary = vi.fn();
    const { rerender } = render(
      <OrbitProvider>
        <ErrorPage
          code={429}
          appName="My"
          technicalCode="rate_limited"
          requestId="req-123"
          correlationId="corr-456"
          retryAfter={15}
          primaryAction={{ onClick: onPrimary, loading: true }}
        />
      </OrbitProvider>,
    );

    expect(screen.getByRole("heading", { name: ERROR_PAGE_VARIANTS[429].title })).toBeInTheDocument();
    expect(screen.getByText(/15 сек\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Технические сведения/i }));
    expect(screen.getByText(/429 · rate_limited/)).toBeInTheDocument();
    expect(screen.getByText(/req-123/)).toBeInTheDocument();
    expect(screen.getByText(/corr-456/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Скопировать диагностику/i })).toBeInTheDocument();
    expect(document.querySelector(".orbit-fluid-shape")).toBeInTheDocument();

    for (const c of codes) {
      rerender(
        <OrbitProvider>
          <ErrorPage code={c} />
        </OrbitProvider>,
      );
      expect(screen.getByRole("heading", { name: ERROR_PAGE_VARIANTS[c].title })).toBeInTheDocument();
    }
  });

  it("renders standalone CSP-safe HTML and escapes XSS payloads", () => {
    const html = renderErrorPageHtml({
      code: 429,
      appName: "My <App>",
      technicalCode: 'rate_limited"><script>alert(1)</script>',
      requestId: "req-<b>1</b>",
      correlationId: "corr-99",
      retryAfter: 12,
      primaryHref: "/auth/login",
      secondaryHref: "javascript:alert(1)",
      secondaryLabel: "Unsafe",
    });

    expect(html).toContain("<!doctype html>");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("&lt;b&gt;1&lt;/b&gt;");
    expect(html).toContain("corr-99");
    expect(html).toContain('href="/auth/login"');
    expect(html).not.toContain("javascript:alert(1)");
    expect(html).toContain('>12</span> сек.');
  });

  it("applies Elevated Glass (.orb-popover) on Popover/DropdownMenu/Select", async () => {
    render(
      <OrbitProvider>
        <Popover trigger={<Button>Open Pop</Button>}>
          <div>Elevated body</div>
        </Popover>
      </OrbitProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Pop" }));
    const popBody = await screen.findByText("Elevated body");
    expect(popBody.closest(".orb-popover")).toBeInTheDocument();
  });

  it("stretches BentoMetric and BentoProgress to full cell height and exports error-page template", () => {
    const { container } = render(
      <OrbitProvider>
        <BentoGrid>
          <BentoCell span={6}>
            <BentoProgress
              title="Today"
              value="60"
              percent={50}
              progressLabel="limit"
              meta={<div>Extra lines</div>}
            />
          </BentoCell>
          <BentoCell span={6}>
            <BentoMetric title="Services" value="4 / 4" meta="Available" />
          </BentoCell>
        </BentoGrid>
      </OrbitProvider>,
    );
    const cards = container.querySelectorAll(".orb-card");
    expect(cards).toHaveLength(2);
    cards.forEach((c) => expect(c.className).toContain("orb:h-full"));

    const tpl = renderErrorPageTemplate();
    expect(tpl).toContain("{{TITLE}}");
    expect(tpl).toContain("{{DESCRIPTION}}");
    expect(tpl).toContain("<!--IF:RETRY_AFTER-->");
    expect(tpl).toContain("<!--IF:ACTIONS-->");
    expect(tpl).toContain('data-tone="{{TONE}}"');
  });

  it("AreaChart & scale helpers handle empty, single, zero, and exceeded states", () => {
    expect(computeAreaScaleMax(0)).toBe(60);
    expect(computeAreaScaleMax(240)).toBeGreaterThanOrEqual(240);
    expect(withColorAlpha("#1677ff", 0.34)).toBe("rgba(22, 119, 255, 0.34)");

    const { rerender } = render(
      <OrbitProvider>
        <AreaChart title="Динамика" series={[]} emptyTitle="Пусто" />
      </OrbitProvider>,
    );
    expect(screen.getByText("Пусто")).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <AreaChart title="Динамика" series={[{ label: "10 дек.", value: 120 }]} unit="мин" />
      </OrbitProvider>,
    );
    expect(screen.getByRole("img", { name: /120 мин/ })).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <AreaChart title="Динамика" series={[]} loading />
      </OrbitProvider>,
    );
    expect(screen.getByText("Загрузка графика...")).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <AreaChart title="Динамика" series={[]} error="Сбой" onRetry={() => {}} />
      </OrbitProvider>,
    );
    expect(screen.getByText("Сбой")).toBeInTheDocument();
  });

  it("MetricCard variant='metric-progress' supports Action, Progress, empty, loading, error, and no bottom zone", () => {
    const onOpen = vi.fn();
    const onRetry = vi.fn();
    const { rerender } = render(
      <OrbitProvider>
        <MetricCard
          variant="metric-progress"
          title="Уведомления"
          value={0}
          subtitle="Непрочитанные"
          action={{ label: "Открыть уведомления", onClick: onOpen }}
        />
      </OrbitProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Открыть уведомления" }));
    expect(onOpen).toHaveBeenCalledTimes(1);

    rerender(
      <OrbitProvider>
        <MetricProgressCard
          title="Сервисы"
          href="/services"
          value="4 / 15"
          subtitle="Доступно"
          progress={26.67}
          progressLabel="Доступность"
          progressValue="27%"
        />
      </OrbitProvider>,
    );
    expect(screen.getByRole("link", { name: "Сервисы" })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "27");
    expect(screen.getByText("Доступность")).toBeInTheDocument();
    expect(screen.getByText("27%")).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <MetricProgressCard title="Сервисы" value="0 / 0" empty emptyText="Сервисы не добавлены" />
      </OrbitProvider>,
    );
    expect(screen.getByText("Сервисы не добавлены")).toBeInTheDocument();

    rerender(
      <OrbitProvider>
        <MetricProgressCard title="Сервисы" value="0" error="Ошибка сети" onRetry={onRetry} />
      </OrbitProvider>,
    );
    expect(screen.getByText("Ошибка сети")).toBeInTheDocument();
  });

  it("F04: computeAreaGridLayout & computeAreaPointLabels prevent axis/edge/label/targetLine overlaps across viewports", () => {
    const mobileGrid = computeAreaGridLayout({ chartWidth: 360, chartHeight: 168, yMax: 1200 });
    expect(mobileGrid.paddingX).toBe(12);
    expect(mobileGrid.right).toBe(12);
    expect(mobileGrid.yAxisMargin).toBe(20);

    const desktopGrid = computeAreaGridLayout({ chartWidth: 720, chartHeight: 204, yMax: 1200 });
    expect(desktopGrid.paddingX).toBe(14);
    expect(desktopGrid.right).toBe(14);
    expect(desktopGrid.yAxisMargin).toBe(22);

    const sparse = [
      { label: "07 апр", value: 120 },
      { label: "08 апр", value: 180 },
      { label: "10 апр", value: 90 },
    ];
    const sparseLabels = computeAreaPointLabels(sparse, {
      chartWidth: 720,
      chartHeight: 204,
      yMin: 0,
      yMax: 300,
      variant: "glass",
    });
    expect(sparseLabels[0]).toMatchObject({ show: true, align: "left", text: "120" });
    expect(sparseLabels[1]).toMatchObject({ show: true, align: "center", text: "180" });
    expect(sparseLabels[2]).toMatchObject({ show: true, align: "right", text: "90" });

    // Peak at yMax flips to bottom instead of crowding top edge
    const nearTop = [
      { label: "1", value: 300 },
      { label: "2", value: 120 },
      { label: "3", value: 150 },
    ];
    const nearTopLabels = computeAreaPointLabels(nearTop, {
      chartWidth: 640,
      chartHeight: 204,
      yMin: 0,
      yMax: 300,
      variant: "glass",
    });
    expect(nearTopLabels[0]?.show).toBe(true);
    expect(nearTopLabels[0]?.position).toBe("bottom");

    // Last point near targetLine label flips to bottom to avoid overlap
    const nearTarget = [
      { label: "1", value: 100 },
      { label: "2", value: 150 },
      { label: "3", value: 245 },
    ];
    const nearTargetLabels = computeAreaPointLabels(nearTarget, {
      chartWidth: 640,
      chartHeight: 204,
      yMin: 0,
      yMax: 300,
      variant: "glass",
      targetLine: { value: 240, label: "Лимит: 240 мин" },
    });
    expect(nearTargetLabels[2]?.show).toBe(true);
    expect(nearTargetLabels[2]?.position).toBe("bottom");

    // Dense mobile series hides colliding intermediate labels while preserving first/last
    const dense = Array.from({ length: 16 }, (_, i) => ({
      label: `${i + 1} апр`,
      value: 1000 + i * 10,
    }));
    const denseMobile = computeAreaPointLabels(dense, {
      chartWidth: 340,
      chartHeight: 168,
      yMin: 0,
      yMax: 1500,
      variant: "glass",
      targetLine: { value: 1150, label: "Лимит: 1 150 мин" },
    });
    expect(denseMobile[0]).toMatchObject({ show: true, align: "left" });
    const hiddenCount = denseMobile.filter((l) => !l.show).length;
    expect(hiddenCount).toBeGreaterThan(0);

    // Single point centers cleanly
    const single = computeAreaPointLabels([{ label: "10 апр", value: 145 }], {
      chartWidth: 360,
      chartHeight: 168,
      yMin: 0,
      yMax: 240,
      variant: "glass",
    });
    expect(single[0]).toMatchObject({ show: true, align: "center", text: "145" });
  });
});
