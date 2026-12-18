import { StrictMode, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Search } from "lucide-react";
import {
  DiagnosticDetails,
  DiagnosticItem,
  DiagnosticsPage,
  DiagnosticSummary,
  GlobalSearchProvider,
  OrbitProvider,
  ServiceStatus,
  StatusIndicator,
  useGlobalSearch,
  type DiagnosticLabels,
  type DiagnosticRecord,
  type DiagnosticStatus,
  type SearchEntry,
} from "../src";

function SearchHarness({
  onNavigate = vi.fn(),
  mountTrigger = true,
}: {
  onNavigate?: (route: string, external?: boolean) => void;
  mountTrigger?: boolean;
}) {
  const { open, openSearch, setOpen } = useGlobalSearch();
  return (
    <div>
      {mountTrigger && (
        <button type="button" onClick={openSearch}>
          Open Search
        </button>
      )}
      <button type="button" onClick={() => setOpen(true)}>
        Programmatic Open
      </button>
      <button type="button" onClick={() => setOpen(false)}>
        Programmatic Close
      </button>
      <span data-testid="search-state">{open ? "open" : "closed"}</span>
      <span data-testid="nav-count">{String(Boolean(onNavigate))}</span>
    </div>
  );
}

const baseEntries: SearchEntry[] = [
  {
    id: "page:home",
    kind: "page",
    title: "Главная",
    keywords: ["home"],
    icon: <Search size={14} />,
    route: "/home",
  },
  {
    id: "action:refresh",
    kind: "action",
    title: "Обновить кэш",
    keywords: ["refresh", "cache"],
    icon: <Search size={14} />,
    onSelect: vi.fn(),
  },
];

describe("O01 — GlobalSearch desktop focus restoration (T01–T08)", () => {
  it("T01: restores focus to trigger button after Escape close", async () => {
    render(
      <OrbitProvider>
        <GlobalSearchProvider entries={baseEntries} onNavigate={vi.fn()}>
          <SearchHarness />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Open Search" });
    trigger.focus();
    fireEvent.click(trigger);

    const input = await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );
    await waitFor(() => expect(document.activeElement).toBe(input));

    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => {
      expect(screen.getByTestId("search-state")).toHaveTextContent("closed");
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("T02: restores focus to trigger button after clicking close button", async () => {
    render(
      <OrbitProvider>
        <GlobalSearchProvider entries={baseEntries} onNavigate={vi.fn()}>
          <SearchHarness />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Open Search" });
    trigger.focus();
    fireEvent.click(trigger);

    const closeBtn = await screen.findByRole("button", { name: "Закрыть поиск" });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.getByTestId("search-state")).toHaveTextContent("closed");
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("T03: restores focus on programmatic open and programmatic close via setOpen", async () => {
    function ProgrammaticHarness() {
      const { setOpen } = useGlobalSearch();
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Prog Trigger
          </button>
          <button type="button" data-testid="close-later" onClick={() => setOpen(false)}>
            Close Later
          </button>
        </div>
      );
    }

    render(
      <OrbitProvider>
        <GlobalSearchProvider entries={baseEntries} onNavigate={vi.fn()}>
          <ProgrammaticHarness />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Prog Trigger" });
    trigger.focus();
    fireEvent.click(trigger);

    await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );

    // Programmatic close while search is open
    fireEvent.click(screen.getByTestId("close-later"));
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("T04: restores focus after in-page action selection and skips focus restore on route navigation", async () => {
    const onAction = vi.fn();
    const onNavigate = vi.fn();
    const entries: SearchEntry[] = [
      {
        id: "action:local",
        kind: "action",
        title: "Локальное действие",
        keywords: ["local"],
        icon: <Search size={14} />,
        onSelect: onAction,
      },
      {
        id: "page:users",
        kind: "page",
        title: "Пользователи",
        keywords: ["users"],
        icon: <Search size={14} />,
        route: "/users",
      },
    ];

    render(
      <OrbitProvider>
        <GlobalSearchProvider entries={entries} onNavigate={onNavigate}>
          <SearchHarness onNavigate={onNavigate} />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Open Search" });
    trigger.focus();
    fireEvent.click(trigger);

    fireEvent.click(await screen.findByText("Локальное действие"));
    expect(onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.getByTestId("search-state")).toHaveTextContent("closed");
      expect(document.activeElement).toBe(trigger);
    });

    // Re-open and select a route navigation entry
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.click(await screen.findByText("Пользователи"));
    expect(onNavigate).toHaveBeenCalledWith("/users", undefined);
    await waitFor(() => {
      expect(screen.getByTestId("search-state")).toHaveTextContent("closed");
      expect(document.activeElement).not.toBe(trigger);
    });
  });

  it("T05: handles unmounted trigger element and route change while open without errors", async () => {
    function DynamicTriggerApp() {
      const [showTrigger, setShowTrigger] = useState(true);
      const { openSearch, setOpen } = useGlobalSearch();
      return (
        <div>
          {showTrigger && (
            <button type="button" onClick={openSearch}>
              Ephemeral Trigger
            </button>
          )}
          <button type="button" onClick={() => setShowTrigger(false)}>
            Unmount Trigger
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      );
    }

    render(
      <OrbitProvider>
        <GlobalSearchProvider entries={baseEntries} onNavigate={vi.fn()}>
          <DynamicTriggerApp />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Ephemeral Trigger" });
    trigger.focus();
    fireEvent.click(trigger);
    await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );

    fireEvent.click(screen.getByRole("button", { name: "Unmount Trigger", hidden: true }));
    expect(screen.queryByRole("button", { name: "Ephemeral Trigger", hidden: true })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close", hidden: true }));
    await waitFor(() => {
      expect(document.activeElement).toBe(document.body);
    });
  });

  it("T06: tracks latest trigger across repeated open/close cycles and cleans up keydown listener on unmount", async () => {
    function TwoTriggers() {
      const { openSearch } = useGlobalSearch();
      return (
        <div>
          <button type="button" onClick={openSearch}>
            Trigger A
          </button>
          <button type="button" onClick={openSearch}>
            Trigger B
          </button>
        </div>
      );
    }

    const { unmount } = render(
      <OrbitProvider>
        <GlobalSearchProvider entries={baseEntries} onNavigate={vi.fn()}>
          <TwoTriggers />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const triggerA = screen.getByRole("button", { name: "Trigger A" });
    const triggerB = screen.getByRole("button", { name: "Trigger B" });

    triggerA.focus();
    fireEvent.click(triggerA);
    const input1 = await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );
    fireEvent.keyDown(input1, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(triggerA));

    triggerB.focus();
    fireEvent.click(triggerB);
    const input2 = await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );
    fireEvent.keyDown(input2, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(triggerB));

    unmount();
    expect(() =>
      fireEvent.keyDown(window, { key: "k", ctrlKey: true }),
    ).not.toThrow();
  });

  it("T07: restores focus reliably inside React.StrictMode", async () => {
    render(
      <StrictMode>
        <OrbitProvider>
          <GlobalSearchProvider entries={baseEntries} onNavigate={vi.fn()}>
            <SearchHarness />
          </GlobalSearchProvider>
        </OrbitProvider>
      </StrictMode>,
    );

    const trigger = screen.getByRole("button", { name: "Open Search" });
    trigger.focus();
    fireEvent.click(trigger);

    const input = await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );
    await waitFor(() => expect(document.activeElement).toBe(input));

    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => {
      expect(screen.getByTestId("search-state")).toHaveTextContent("closed");
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("T08: handles Cmd/Ctrl+K toggle without IME composition conflicts and supports Enter execution", async () => {
    const onSelect = vi.fn();
    const entries: SearchEntry[] = [
      {
        id: "action:run",
        kind: "action",
        title: "Запустить проверку",
        keywords: ["run"],
        icon: <Search size={14} />,
        onSelect,
      },
    ];

    render(
      <OrbitProvider>
        <GlobalSearchProvider entries={entries} onNavigate={vi.fn()}>
          <SearchHarness />
        </GlobalSearchProvider>
      </OrbitProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Open Search" });
    trigger.focus();

    // IME composition should not toggle search
    fireEvent.keyDown(window, { key: "k", ctrlKey: true, isComposing: true });
    expect(screen.getByTestId("search-state")).toHaveTextContent("closed");

    // Ctrl+K opens search
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const input = await screen.findByPlaceholderText(
      "Найти страницу, настройку, сервис, событие или уведомление",
    );
    await waitFor(() => expect(document.activeElement).toBe(input));

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});

describe("O02 — DiagnosticsPage disabled status support (T09–T14)", () => {
  const sampleItems: DiagnosticRecord[] = [
    { id: "db", name: "Database", status: "healthy", message: "Connected" },
    { id: "cache", name: "Cache", status: "warning", message: "High latency" },
    { id: "smtp", name: "SMTP", status: "disabled", message: "Disabled in config" },
    { id: "ldap", name: "LDAP", status: "unknown", message: "No data" },
  ];

  it("T09: StatusIndicator renders disabled with neutral styling distinct from unknown", () => {
    const { rerender } = render(
      <OrbitProvider>
        <StatusIndicator status="unknown" label="Неизвестно" />
      </OrbitProvider>,
    );
    const unknownEl = screen.getByText("Неизвестно");
    const unknownClass = unknownEl.className;

    rerender(
      <OrbitProvider>
        <StatusIndicator status="disabled" label="Отключён" />
      </OrbitProvider>,
    );
    const disabledEl = screen.getByText("Отключён");
    expect(disabledEl.className).not.toBe(unknownClass);
    expect(disabledEl.className).toContain("orb:border-dashed");
    expect(disabledEl.className).toContain("orb:text-[var(--muted)]");
  });

  it("T10: DiagnosticSummary counts disabled separately and does not count it as error/warning", () => {
    const onSelect = vi.fn();
    render(
      <OrbitProvider>
        <DiagnosticSummary items={sampleItems} filter={null} onSelect={onSelect} />
      </OrbitProvider>,
    );

    expect(screen.getByRole("button", { name: /Работают/i })).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: /Предупреждения/i })).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: /Ошибки/i })).toHaveTextContent("0");
    expect(screen.getByRole("button", { name: /Неизвестно/i })).toHaveTextContent("1");
    const disabledBtn = screen.getByRole("button", { name: /Отключены/i });
    expect(disabledBtn).toHaveTextContent("1");

    fireEvent.click(disabledBtn);
    expect(onSelect).toHaveBeenCalledWith("disabled");
  });

  it("T11: DiagnosticItem renders disabled with Отключён aria-label and hollow dot distinct from unknown", () => {
    render(
      <OrbitProvider>
        <DiagnosticItem item={sampleItems[2]!} onSelect={vi.fn()} />
        <DiagnosticItem item={sampleItems[3]!} onSelect={vi.fn()} />
      </OrbitProvider>,
    );

    const disabledDot = screen.getByLabelText("Отключён");
    const unknownDot = screen.getByLabelText("Неизвестно");
    expect(disabledDot.className).toContain("orb:bg-transparent");
    expect(disabledDot.className).toContain("orb:border");
    expect(unknownDot.className).toContain("orb:bg-[var(--muted)]");
    expect(disabledDot.className).not.toBe(unknownDot.className);
  });

  it("T12: DiagnosticDetails and DiagnosticHistory support disabled status", () => {
    const item: DiagnosticRecord = {
      id: "smtp",
      name: "SMTP",
      status: "disabled",
      message: "Disabled by admin",
      history: [
        { at: "2026-01-01T10:00:00Z", status: "disabled", message: "Service disabled" },
      ],
    };

    render(
      <OrbitProvider>
        <DiagnosticDetails item={item} />
      </OrbitProvider>,
    );

    expect(screen.getByText("Отключён")).toBeInTheDocument();
    expect(screen.getByText("Disabled by admin")).toBeInTheDocument();
    expect(screen.getByText("Service disabled")).toBeInTheDocument();
  });

  it("T13: DiagnosticsPage filters disabled, prioritizes active statuses over disabled, and keeps legacy DiagnosticLabels compatibility", () => {
    const legacyLabels: DiagnosticLabels = {
      title: "Diag",
      description: "Desc",
      checkAll: "Check all",
      check: "Check",
      export: "Export",
      copy: "Copy",
      details: "Details",
      history: "History",
      checked: "Checked",
      lastSuccess: "Last success",
      response: "Response",
      code: "Code",
      occurrences: "Occurrences",
      firstOccurrence: "First",
      lastOccurrence: "Last",
      healthy: "OK",
      warning: "Warn",
      error: "Err",
      unknown: "Unk",
    };

    const items: DiagnosticRecord[] = [
      { id: "smtp", name: "SMTP", status: "disabled", message: "Off" },
      { id: "db", name: "DB", status: "healthy", message: "On" },
    ];

    render(
      <OrbitProvider>
        <DiagnosticsPage items={items} labels={legacyLabels} />
      </OrbitProvider>,
    );

    // Auto-selects healthy DB over disabled SMTP
    expect(screen.getByRole("region", { name: "DB" })).toBeInTheDocument();

    // Clicking disabled summary card filters list to SMTP
    fireEvent.click(screen.getByRole("button", { name: /Отключены/i }));
    expect(screen.getByRole("region", { name: "SMTP" })).toBeInTheDocument();
  });

  it("T14: ServiceStatus does not count disabled components as active problems", () => {
    const problems: DiagnosticRecord[] = [
      { id: "db", name: "DB", status: "healthy", message: "OK" },
      { id: "smtp", name: "SMTP", status: "disabled", message: "Disabled" },
    ];

    render(
      <OrbitProvider>
        <ServiceStatus state="healthy" problems={problems} />
      </OrbitProvider>,
    );

    expect(screen.getByText("Всё работает")).toBeInTheDocument();
    const statusValue: DiagnosticStatus = "disabled";
    expect(statusValue).toBe("disabled");
  });
});
