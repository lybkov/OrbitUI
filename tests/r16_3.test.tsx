import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Activity, Home, Layers } from "lucide-react";
import {
  AppShell,
  SettingsPage,
  SettingsRegistry,
  ThemeProvider,
  type AppNavItem,
  type DiagnosticRecord,
} from "../src";
import { SystemStatusPopover } from "../src/components/ServiceStatus";

describe("OrbitUI 0.23.1 R16.3 fixes (F66, F67, F69)", () => {
  it("F66: SettingsPage hides duplicate PageHeading when showHeading={false}", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const registry = new SettingsRegistry();
    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <SettingsPage
            registry={registry}
            onNavigate={() => {}}
            href={(id) => `#${id}`}
            renderSection={() => <div>Section</div>}
          />
        </ThemeProvider>
      </QueryClientProvider>,
    );
    expect(screen.getByRole("heading", { name: "Настройки" })).toBeInTheDocument();

    rerender(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <SettingsPage
            showHeading={false}
            registry={registry}
            onNavigate={() => {}}
            href={(id) => `#${id}`}
            renderSection={() => <div>Section</div>}
          />
        </ThemeProvider>
      </QueryClientProvider>,
    );
    expect(screen.queryByRole("heading", { name: "Настройки" })).toBeNull();
  });

  it("F67: splits navigation and chevron expand for parent items with own route, and allows manual collapse", () => {
    const onNavigate = vi.fn();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const navItems: AppNavItem[] = [
      { id: "home", label: "Главная", icon: Home, to: "/" },
      {
        id: "infra",
        label: "Инфраструктура",
        icon: Layers,
        to: "/infra",
        children: [{ id: "tasks", label: "Задачи", icon: Activity, to: "/infra/tasks" }],
      },
    ];

    render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AppShell
            appName="TestApp"
            navigation={navItems}
            activePath="/infra/tasks"
            onNavigate={onNavigate}
            sidebarCollapsed={false}
          >
            <div>Body</div>
          </AppShell>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    // Active group auto-expands initially
    expect(screen.getByRole("button", { name: "Задачи" })).toBeInTheDocument();
    const collapseBtn = screen.getByRole("button", { name: "Свернуть Инфраструктура" });
    expect(collapseBtn).toHaveAttribute("aria-expanded", "true");

    // Manual collapse must stay collapsed without calling onNavigate
    fireEvent.click(collapseBtn);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Задачи" })).toBeNull();

    // Clicking chevron expands without calling onNavigate
    const expandBtn = screen.getByRole("button", { name: "Раскрыть Инфраструктура" });
    fireEvent.click(expandBtn);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Задачи" })).toBeInTheDocument();

    // Clicking parent label navigates without collapsing
    const sidebarInfraBtn = screen
      .getAllByRole("button", { name: "Инфраструктура" })
      .find((el) => el.getAttribute("data-orb-nav-btn") === "true")!;
    fireEvent.click(sidebarInfraBtn);
    expect(onNavigate).toHaveBeenCalledWith("/infra", expect.objectContaining({ id: "infra" }));
    expect(screen.getByRole("button", { name: "Задачи" })).toBeInTheDocument();
  });

  it("F69: SystemStatusPopover renders compact healthy summary, top-3 severity-sorted issues, and unknown/stale state", () => {
    const healthyItems: DiagnosticRecord[] = [
      { id: "db", name: "Database", status: "healthy", message: "OK", checked_at: "2026-01-01T00:00:00Z" },
      { id: "auth", name: "Auth", status: "healthy", message: "OK", checked_at: "2026-01-01T00:00:00Z" },
      { id: "notify", name: "Notify", status: "disabled", message: "Disabled", checked_at: "2026-01-01T00:00:00Z" },
    ];
    const { rerender } = render(
      <SystemStatusPopover items={healthyItems} detail="Обновлено: 12:00" onDiagnostics={() => {}} />,
    );
    expect(screen.getByText("Все системы работают")).toBeInTheDocument();
    expect(screen.getByText("2 из 2 проверок пройдено")).toBeInTheDocument();
    expect(screen.queryByText("Database")).toBeNull();
    expect(screen.queryByText("Auth")).toBeNull();

    const issueItems: DiagnosticRecord[] = [
      { id: "ok", name: "HealthyComp", status: "healthy", message: "OK", checked_at: "2026-01-01T00:00:00Z" },
      { id: "u1", name: "UnknownComp", status: "unknown", message: "No data", checked_at: "2026-01-01T00:00:00Z" },
      { id: "w1", name: "WarnComp", status: "warning", message: "Slow", checked_at: "2026-01-01T00:00:00Z" },
      { id: "e1", name: "ErrorComp1", status: "error", message: "Down", checked_at: "2026-01-01T00:00:00Z" },
      { id: "e2", name: "ErrorComp2", status: "error", message: "Failed", checked_at: "2026-01-01T00:00:00Z" },
    ];
    rerender(<SystemStatusPopover items={issueItems} onDiagnostics={() => {}} />);
    expect(screen.getByText("Обнаружены проблемы: 4")).toBeInTheDocument();
    expect(screen.getByText("ErrorComp1")).toBeInTheDocument();
    expect(screen.getByText("ErrorComp2")).toBeInTheDocument();
    expect(screen.getByText("WarnComp")).toBeInTheDocument();
    expect(screen.queryByText("UnknownComp")).toBeNull();
    expect(screen.queryByText("HealthyComp")).toBeNull();
    expect(screen.getByText("Ещё 1 проблем")).toBeInTheDocument();

    rerender(<SystemStatusPopover items={[]} state="stale" detail="Последняя проверка: 11:50" />);
    expect(screen.getByText("Диагностические данные устарели")).toBeInTheDocument();
    expect(screen.queryByText("Все системы работают")).toBeNull();
  });
});
