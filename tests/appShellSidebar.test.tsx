import { fireEvent, render, screen, within } from "@testing-library/react";
import { Bell, FolderGit2, History, Home, Layers, Settings } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, OrbitProvider, normalizeAppNavigation, type AppNavItem } from "../src";

const baseNav: AppNavItem[] = [
  { id: "home", label: "Главная", to: "/", icon: Home },
  { id: "projects", label: "Проекты", to: "/projects", icon: FolderGit2, badge: 3 },
  { id: "history", label: "История", to: "/history", icon: History },
];

describe("OrbitUI 0.15.0 standardized AppShell sidebar", () => {
  it("normalizes settingsPath and places settings directly above profile in bottom block", () => {
    render(
      <OrbitProvider>
        <AppShell
          appName="Deploy"
          navigation={baseNav}
          settingsPath="/settings"
          activePath="/projects"
          user={{ name: "Andrey", roleLabel: "Владелец" }}
          onLogout={() => {}}
        >
          <div>Content</div>
        </AppShell>
      </OrbitProvider>,
    );

    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    const nav = aside.querySelector("nav");
    expect(nav).not.toBeNull();
    expect(within(nav!).queryByRole("button", { name: "Настройки" })).toBeNull();
    expect(within(nav!).getByRole("button", { name: /Проекты/ })).toBeInTheDocument();

    const buttons = Array.from(aside.querySelectorAll("button")).map((b) =>
      (b.getAttribute("aria-label") || b.textContent || "").trim(),
    );
    const settingsIdx = buttons.findIndex((t) => t.includes("Настройки"));
    const profileIdx = buttons.findIndex((t) => t.includes("Andrey"));
    const collapseIdx = buttons.findIndex((t) => t.includes("Свернуть") || t.includes("Развернуть"));
    expect(settingsIdx).toBeGreaterThan(-1);
    expect(profileIdx).toBe(settingsIdx + 1);
    expect(collapseIdx).toBe(profileIdx + 1);
  });

  it("supports legacy settings item regardless of input array order and avoids duplicates", () => {
    const legacyFirst: AppNavItem[] = [
      { id: "settings", label: "Настройки", to: "/settings", icon: Settings },
      ...baseNav,
    ];
    const norm = normalizeAppNavigation({ navigation: legacyFirst, settingsPath: "/settings" });
    expect(norm.mainItems.map((i) => i.id)).toEqual(["home", "projects", "history"]);
    expect(norm.settingsItem?.to).toBe("/settings");
    expect(norm.allItems.filter((i) => i.id === "settings")).toHaveLength(1);
  });

  it("respects settingsAccess={false} and apps without settings", () => {
    const denied = normalizeAppNavigation({ navigation: baseNav, settingsPath: "/settings", settingsAccess: false });
    expect(denied.settingsItem).toBeNull();
    const none = normalizeAppNavigation({ navigation: baseNav });
    expect(none.settingsItem).toBeNull();
  });

  it("marks nested settings routes active and preserves collapsed/expanded structure", () => {
    render(
      <OrbitProvider defaultSidebarCollapsed>
        <AppShell
          appName="Deploy"
          navigation={baseNav}
          settingsPath="/settings"
          activePath="/settings/diagnostics"
          user={{ name: "Andrey" }}
        >
          <div>Diag</div>
        </AppShell>
      </OrbitProvider>,
    );

    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    const settingsBtn = within(aside).getByRole("button", { name: "Настройки" });
    expect(settingsBtn).toHaveAttribute("aria-current", "page");

    const expandBtn = within(aside).getByRole("button", { name: "Развернуть меню" });
    fireEvent.click(expandBtn);
    expect(within(aside).getByRole("button", { name: "Свернуть меню" })).toBeInTheDocument();
  });

  it("moves settings out of mobile dock into 'Ещё' BottomSheet and supports logout", () => {
    const onLogout = vi.fn();
    const fiveNav: AppNavItem[] = [
      ...baseNav,
      { id: "layers", label: "Слои", to: "/layers", icon: Layers },
      { id: "alerts", label: "Уведомления", to: "/alerts", icon: Bell, badge: 5 },
    ];
    render(
      <OrbitProvider>
        <AppShell
          appName="My"
          navigation={fiveNav}
          settingsPath="/settings"
          activePath="/settings"
          user={{ name: "Andrey", roleLabel: "Owner" }}
          onLogout={onLogout}
        >
          <div>Content</div>
        </AppShell>
      </OrbitProvider>,
    );

    const mobileNav = screen.getByRole("navigation", { name: "Мобильная навигация" });
    expect(within(mobileNav).queryByRole("button", { name: "Настройки" })).toBeNull();

    const moreBtn = within(mobileNav).getByRole("button", { name: "Ещё" });
    fireEvent.click(moreBtn);

    const sheet = screen.getByRole("dialog");
    expect(within(sheet).getByRole("button", { name: "Настройки" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(within(sheet).getByRole("button", { name: "Выйти" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
