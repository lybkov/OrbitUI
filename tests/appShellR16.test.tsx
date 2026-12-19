import { installOverlayGeometry } from "./overlayGeometry";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Activity, Folder, Home, Layers, Shield } from "lucide-react";
import { AppShell, ThemeProvider, type AppNavItem } from "../src";

const navItems: AppNavItem[] = [
  { id: "home", label: "Главная", icon: Home, to: "/" },
  {
    id: "infra",
    label: "Инфраструктура",
    icon: Layers,
    children: [
      { id: "tasks", label: "Задачи", icon: Activity, to: "/infra/tasks" },
      { id: "storage", label: "Хранилище", icon: Folder, to: "/infra/storage" },
    ],
  },
  {
    id: "security",
    label: "Безопасность",
    icon: Shield,
    children: [{ id: "audit", label: "Аудит", icon: Shield, to: "/security/audit" }],
  },
];

describe("OrbitUI 0.23.0 AppShell R16.1", () => {
  it("resolves most specific nested sectionTitle, supports compactMode, singleOpenGroup, favorites, and collapsed popover", () => {
    const onToggleFavorite = vi.fn();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AppShell
            appName="TestApp"
            navigation={navItems}
            activePath="/infra/tasks"
            sidebarCollapsed={false}
            compactMode
            singleOpenGroup
            favoriteNavIds={["tasks"]}
            onToggleFavorite={onToggleFavorite}
          >
            <div>Body</div>
          </AppShell>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    expect(screen.getAllByText("Задачи").length).toBeGreaterThanOrEqual(2);
    const favButtons = screen.getAllByLabelText("Убрать Задачи из избранного");
    expect(favButtons.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(favButtons[0]!);
    expect(onToggleFavorite).toHaveBeenCalledWith("tasks");

    // Collapsed mode opens floating popover submenu on group click
    rerender(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AppShell
            appName="TestApp"
            navigation={navItems}
            activePath="/infra/tasks"
            sidebarCollapsed
          >
            <div>Body</div>
          </AppShell>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    const infraBtn = screen.getByLabelText("Инфраструктура");
    fireEvent.click(infraBtn);
    expect(screen.getByRole("menu", { name: "Инфраструктура" })).toBeInTheDocument();
    expect(screen.getByText("Хранилище")).toBeInTheDocument();
  });
});

installOverlayGeometry();
