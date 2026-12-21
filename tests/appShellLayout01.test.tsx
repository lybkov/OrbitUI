import { render, screen, within } from "@testing-library/react";
import { FolderGit2, Home, Sparkles } from "lucide-react";
import { describe, expect, it } from "vitest";
import { AppShell, OrbitProvider, PageHeading, type AppNavItem } from "../src";

const nav: AppNavItem[] = [
  { id: "home", label: "Главная", to: "/", icon: Home },
  { id: "projects", label: "Проекты", to: "/projects", icon: FolderGit2 },
];

describe("ORBITUI-LAYOUT-01 AppShell compact layout", () => {
  it("removes global header, renders brand in Sidebar, and places ServiceStatus, ServiceSwitcher, GlobalSearch in top-right order", () => {
    const { container } = render(
      <OrbitProvider>
        <AppShell
          appName="MyApp"
          appLogo={<Sparkles data-testid="app-logo" />}
          navigation={nav}
          activePath="/"
          sidebarCollapsed={false}
          headerActions={<button type="button">CustomAction</button>}
          serviceStatus={{ state: "degraded", serviceName: "MyApp", detail: "Warn" }}
          serviceSwitcherItems={[{ name: "My", url: "https://my.lybkov.ru", icon: "home", icon_svg: "" }]}
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={() => {}}
        >
          <PageHeading title="Главная" />
          <div>Workspace content</div>
        </AppShell>
      </OrbitProvider>,
    );

    // No global AppShell <header> bar (PageHeading uses <header> for page heading, so check no glass global header)
    expect(container.querySelector("header.glass")).toBeNull();

    // Brand is in Sidebar top
    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    expect(within(aside).getByTestId("app-logo")).toBeInTheDocument();
    expect(within(aside).getByText("MyApp")).toBeInTheDocument();

    // PageHeading title is rendered
    expect(screen.getByRole("heading", { level: 1, name: "Главная" })).toBeInTheDocument();

    // Top-right controls order: custom headerActions -> ServiceStatus -> ServiceSwitcher -> GlobalSearch
    const topActions = container.querySelector('[data-orb-top-actions="true"]') as HTMLElement;
    expect(topActions).not.toBeNull();
    const rightControls = topActions.lastElementChild as HTMLElement;
    const html = rightControls.innerHTML;
    const customIdx = html.indexOf("CustomAction");
    const statusIdx = html.indexOf("Warn");
    const switcherIdx = html.indexOf("Сервисы");
    const searchIdx = html.indexOf("Поиск");
    expect(customIdx).toBeGreaterThan(-1);
    expect(statusIdx).toBeGreaterThan(customIdx);
    expect(switcherIdx).toBeGreaterThan(statusIdx);
    expect(searchIdx).toBeGreaterThan(switcherIdx);
  });

  it("shows only logo and nav icons in collapsed Sidebar without appName text", () => {
    render(
      <OrbitProvider defaultSidebarCollapsed>
        <AppShell
          appName="MyApp"
          appLogo={<Sparkles data-testid="app-logo-collapsed" />}
          navigation={nav}
          activePath="/"
          settingsPath="/settings"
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
    expect(within(aside).getByRole("button", { name: "MyApp" })).toBeInTheDocument();
    expect(within(aside).getByRole("button", { name: "Развернуть меню" })).toBeInTheDocument();
  });
});
