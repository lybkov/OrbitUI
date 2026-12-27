import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Home, Layers, Shield } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  APP_IDENTITY_ICON_CATALOG,
  AppShell,
  ICON_COLOR_PALETTES,
  ICON_PRESETS,
  IdentityDesigner,
  ThemeProvider,
  applyIconPreset,
  createDefaultEcosystemIcon,
  type AppNavItem,
} from "../src";
import { installOverlayGeometry } from "./overlayGeometry";

installOverlayGeometry();
afterEach(cleanup);

const nav: AppNavItem[] = [
  { id: "home", label: "Главная", icon: Home, to: "/" },
  {
    id: "group",
    label: "Раздел",
    icon: Layers,
    children: [{ id: "child", label: "Подраздел", icon: Shield, to: "/group/child" }],
  },
];

describe("OrbitUI 0.26.0 R18.2 — Sidebar tooltips, Favorites removal, Icon Constructor", () => {
  it("T01/T02/T03: omits tooltips & favorites in expanded Sidebar, preserves tooltips in collapsed Sidebar", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AppShell appName="Orbit" navigation={nav} settingsPath="/settings" activePath="/" sidebarCollapsed={false}>
            <div>Body</div>
          </AppShell>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    const homeBtn = within(aside).getByRole("button", { name: "Главная" });
    expect(homeBtn).not.toHaveAttribute("title");
    expect(homeBtn.closest("[data-state]")).toBeNull();
    expect(within(aside).queryByLabelText(/избранн/i)).toBeNull();
    expect(within(aside).getByRole("button", { name: "Свернуть меню" }).closest("[data-state]")).toBeNull();

    // Collapsed mode preserves tooltip trigger & title for icon-only items
    rerender(
      <QueryClientProvider client={qc}>
        <ThemeProvider>
          <AppShell appName="Orbit" navigation={nav} settingsPath="/settings" activePath="/" sidebarCollapsed>
            <div>Body</div>
          </AppShell>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    const collapsedHome = within(aside).getByRole("button", { name: "Главная" });
    expect(collapsedHome).toHaveAttribute("title", "Главная");
    expect(collapsedHome.closest("[data-state]")).not.toBeNull();
    expect(within(aside).getByRole("button", { name: "Развернуть меню" }).closest("[data-state]")).not.toBeNull();
  });

  it("T13-T28: icon constructor supports Ecosystem preset, 8 palettes, search, categories, colors, geometry & previews", () => {
    const initial = createDefaultEcosystemIcon("layers", "turquoise");
    expect(initial).toMatchObject({
      source: "library",
      fill: "linear",
      angle: 145,
      radius: 24,
      size: 52,
      foreground: "#FFFFFF",
      background: "#0EA5B7",
      background_end: "#075985",
      preset: "ecosystem",
    });
    expect(ICON_COLOR_PALETTES).toHaveLength(8);
    expect(ICON_PRESETS.map((p) => p.id)).toEqual(["ecosystem", "solid", "minimal", "monogram"]);
    expect(APP_IDENTITY_ICON_CATALOG.length).toBeGreaterThanOrEqual(120);

    const onChange = vi.fn();
    const { rerender } = render(
      <IdentityDesigner
        value={initial}
        appName="Orbit App"
        onChange={onChange}
        onUpload={async () => ({ id: "up1" })}
      />,
    );

    // Search Russian keyword & select icon
    fireEvent.change(screen.getByLabelText("Поиск иконки"), { target: { value: "ракета" } });
    fireEvent.click(screen.getByRole("option", { name: /Запуск \(rocket\)/ }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ symbol: "rocket" }));

    // Apply Indigo palette
    fireEvent.click(screen.getByRole("button", { name: "Индиго" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ background: "#818CF8", background_end: "#4338CA", foreground: "#FFFFFF" }),
    );

    // Switch to Radial fill -> shows center X/Y sliders
    const radial = { ...initial, fill: "radial" as const };
    rerender(
      <IdentityDesigner
        value={radial}
        appName="Orbit App"
        onChange={onChange}
        onUpload={async () => ({ id: "up1" })}
      />,
    );
    expect(screen.getByLabelText("Центр градиента X")).toBeInTheDocument();
    expect(screen.getByLabelText("Центр градиента Y")).toBeInTheDocument();

    // Geometry sliders & manual HEX input
    fireEvent.change(screen.getByLabelText("Скругление углов"), { target: { value: "30" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ radius: 30 }));
    fireEvent.change(screen.getByLabelText("Цвет символа"), { target: { value: "#112233" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ foreground: "#112233" }));

    // Presets Solid, Minimal, Monogram
    expect(applyIconPreset("solid", initial).fill).toBe("solid");
    expect(applyIconPreset("minimal", initial).fill).toBe("transparent");
    const mono = applyIconPreset("monogram", initial, undefined, "Орбита");
    expect(mono.source).toBe("initials");
    expect(mono.symbol).toBe("О");

    // Compact previews, both theme surfaces and the maskable icon.
    for (const label of ["16", "24", "32", "48", "Светлая", "Тёмная", "Orbit App"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByTitle("PWA Maskable")).toBeInTheDocument();
  });
});
