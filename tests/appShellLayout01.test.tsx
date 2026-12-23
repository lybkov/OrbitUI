import { fireEvent, render, screen, within } from "@testing-library/react";
import { FolderGit2, Home, Sparkles } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, OrbitProvider, PageHeading, type AppNavItem } from "../src";

const nav: AppNavItem[] = [
  { id: "home", label: "Главная", to: "/", icon: Home },
  { id: "projects", label: "Проекты", to: "/projects", icon: FolderGit2 },
];

const sampleServices = [
  {
    name: "MyApp",
    url: "https://app.example.com",
    icon: "home",
    icon_svg: '<svg viewBox="0 0 24 24"><path d="M3 10l9-7 9 7v11H3z"/></svg>',
  },
  {
    name: "Deploy",
    url: "https://deploy.example.com",
    icon: "server",
    icon_svg: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="8" rx="2"/></svg>',
  },
];

describe("UI-01 AppShell global interface", () => {
  it("T01-T04, T10: removes top bar and reserved space, integrates ServiceSwitcher into Sidebar logo, orders Sidebar footer", () => {
    const { container } = render(
      <OrbitProvider>
        <AppShell
          appName="MyApp"
          appLogo={<Sparkles data-testid="app-logo" />}
          navigation={nav}
          activePath="/"
          settingsPath="/settings"
          sidebarCollapsed={false}
          serviceSwitcherItems={sampleServices}
          currentServiceUrl="https://app.example.com"
          serviceStatus={{ state: "healthy", serviceName: "MyApp" }}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <PageHeading title="Главная" />
          <div>Workspace content</div>
        </AppShell>
      </OrbitProvider>,
    );

    // T01 & T02: No global header bar and no top utility container
    expect(container.querySelector("header.glass")).toBeNull();
    expect(container.querySelector('[data-orb-top-actions="true"]')).toBeNull();

    // T03 & T04: Logo in Sidebar opens ServiceSwitcher and displays active service
    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    const logoSwitcher = within(aside).getByRole("button", { name: "MyApp — сервисы" });
    expect(within(logoSwitcher).getByTestId("app-logo")).toBeInTheDocument();
    expect(within(logoSwitcher).getByText("MyApp")).toBeInTheDocument();
    fireEvent.click(logoSwitcher);
    expect(screen.getByTitle("MyApp")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTitle("Deploy")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });

    // T10: Sidebar footer order: GlobalSearch -> UserProfile -> Settings -> Collapse
    const buttons = Array.from(aside.querySelectorAll("button")).map((b) =>
      (b.getAttribute("aria-label") || b.textContent || "").trim(),
    );
    const searchIdx = buttons.findIndex((t) => t.startsWith("Поиск"));
    const profileIdx = buttons.findIndex((t) => t.includes("Andrey"));
    const settingsIdx = buttons.findIndex((t) => t.includes("Настройки"));
    const collapseIdx = buttons.findIndex((t) => t.includes("Свернуть меню"));
    expect(searchIdx).toBeGreaterThan(-1);
    expect(profileIdx).toBeGreaterThan(searchIdx);
    expect(settingsIdx).toBeGreaterThan(profileIdx);
    expect(collapseIdx).toBeGreaterThan(settingsIdx);

    // Expanded GlobalSearch shows label and shortcut
    const searchBtn = within(aside).getByRole("button", { name: /Поиск/i });
    expect(within(searchBtn).getByText("Поиск")).toBeInTheDocument();
    expect(searchBtn.querySelector("kbd")).not.toBeNull();
  });

  it("T06, T07, T10: supports collapsed Sidebar icon-only search, logo switcher, and Cmd+K / Ctrl+K", () => {
    render(
      <OrbitProvider defaultSidebarCollapsed>
        <AppShell
          appName="MyApp"
          appLogo={<Sparkles data-testid="app-logo-collapsed" />}
          navigation={nav}
          activePath="/"
          settingsPath="/settings"
          serviceSwitcherItems={sampleServices}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );

    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    expect(within(aside).getByTestId("app-logo-collapsed")).toBeInTheDocument();
    expect(within(aside).queryByText("MyApp")).toBeNull();
    expect(within(aside).getByRole("button", { name: "MyApp — сервисы" })).toBeInTheDocument();
    expect(within(aside).getByRole("button", { name: "Развернуть меню" })).toBeInTheDocument();

    // Collapsed GlobalSearch shows icon only (no visible "Поиск" text or kbd inside button)
    const searchBtn = within(aside).getByRole("button", { name: /Поиск/i });
    expect(within(searchBtn).queryByText("Поиск")).toBeNull();
    expect(searchBtn.querySelector("kbd")).toBeNull();

    // T06: Click opens GlobalSearch
    fireEvent.click(searchBtn);
    expect(screen.getByRole("dialog", { name: "Поиск по приложению" })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.queryByRole("dialog", { name: "Поиск по приложению" })).toBeNull();

    // T07: Cmd+K opens GlobalSearch
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(screen.getByRole("dialog", { name: "Поиск по приложению" })).toBeInTheDocument();
  });

  it("T08, T09: integrates system status into avatar and ProfileMenu with problem count and diagnostics navigation", () => {
    const onDiagnostics = vi.fn();
    const { rerender } = render(
      <OrbitProvider>
        <AppShell
          appName="MyApp"
          navigation={nav}
          activePath="/"
          serviceStatus={{
            state: "healthy",
            problems: [{ id: "db", name: "DB", status: "healthy", message: "OK" }],
            onDiagnostics,
          }}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );

    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    expect(aside.querySelector("[data-status-indicator]")).toBeNull();

    // Warning -> orange indicator
    rerender(
      <OrbitProvider>
        <AppShell
          appName="MyApp"
          navigation={nav}
          activePath="/"
          serviceStatus={{
            state: "degraded",
            problems: [
              { id: "db", name: "DB", status: "healthy", message: "OK" },
              { id: "cache", name: "Cache", status: "warning", message: "Slow" },
            ],
            onDiagnostics,
          }}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );
    expect(aside.querySelector('[data-status-indicator="warning"]')).not.toBeNull();

    // Error -> red indicator & ProfileMenu problem count + diagnostics action
    rerender(
      <OrbitProvider>
        <AppShell
          appName="MyApp"
          navigation={nav}
          activePath="/"
          serviceStatus={{
            state: "error",
            problems: [
              { id: "db", name: "DB", status: "error", message: "Down" },
              { id: "cache", name: "Cache", status: "warning", message: "Slow" },
            ],
            onDiagnostics,
          }}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );
    expect(aside.querySelector('[data-status-indicator="error"]')).not.toBeNull();

    fireEvent.click(within(aside).getByRole("button", { name: /Профиль: Andrey/ }));
    expect(screen.getByText("Проблемы: 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Открыть диагностику" }));
    expect(onDiagnostics).toHaveBeenCalledTimes(1);

    // Unknown -> neutral indicator
    rerender(
      <OrbitProvider>
        <AppShell
          appName="MyApp"
          navigation={nav}
          activePath="/"
          serviceStatus={{ state: "unknown", onDiagnostics }}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <div>Body</div>
        </AppShell>
      </OrbitProvider>,
    );
    expect(aside.querySelector('[data-status-indicator="unknown"]')).not.toBeNull();
  });
});
