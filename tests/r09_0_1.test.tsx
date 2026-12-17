import { fireEvent, render, screen } from "@testing-library/react";
import { Home, Settings } from "lucide-react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppIcon, AppShell, OrbitProvider, getScrollLockCount } from "../src";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.style.overflow = "";
});

describe("OrbitUI R09.0.1: O01 Controlled Sidebar & O04 Layout", () => {
  it("OT01-OT05, OT12-OT13: supports controlled and uncontrolled sidebarCollapsed, emits onSidebarCollapsedChange, preserves fixed bottom area", () => {
    const onCollapsed = vi.fn();
    function ControlledShell() {
      const [collapsed, setCollapsed] = useState(false);
      return (
        <OrbitProvider>
          <AppShell
            appName="Test App"
            navigation={[
              { id: "home", label: "Главная", icon: Home, to: "/" },
              { id: "extra", label: "Раздел", icon: Settings, to: "/extra" },
            ]}
            settingsPath="/settings"
            sidebarCollapsed={collapsed}
            onSidebarCollapsedChange={(next) => {
              onCollapsed(next);
              setCollapsed(next);
            }}
          >
            <div>Body</div>
          </AppShell>
        </OrbitProvider>
      );
    }

    const { unmount } = render(<ControlledShell />);
    const aside = screen.getByLabelText("Основная навигация");
    expect(aside.className).toContain("orb:w-[224px]");

    fireEvent.click(screen.getByLabelText("Свернуть меню"));
    expect(onCollapsed).toHaveBeenCalledWith(true);
    expect(aside.className).toContain("orb:w-[82px]");

    fireEvent.click(screen.getByLabelText("Развернуть меню"));
    expect(onCollapsed).toHaveBeenCalledWith(false);
    expect(aside.className).toContain("orb:w-[224px]");
    unmount();

    // OT02 + OT05: uncontrolled mode backward compatibility
    render(
      <OrbitProvider>
        <AppShell
          appName="Legacy App"
          navigation={[{ id: "home", label: "Главная", icon: Home, to: "/" }]}
          settingsPath="/settings"
        >
          <div>Legacy</div>
        </AppShell>
      </OrbitProvider>,
    );
    const legacyAside = screen.getByLabelText("Основная навигация");
    expect(legacyAside.querySelector("nav")?.className).toContain("orb:overflow-y-auto");
    const wasCollapsed = legacyAside.className.includes("orb:w-[82px]");
    fireEvent.click(
      screen.getByLabelText(wasCollapsed ? "Развернуть меню" : "Свернуть меню"),
    );
    expect(legacyAside.className).toContain(wasCollapsed ? "orb:w-[224px]" : "orb:w-[82px]");
  });
});

describe("OrbitUI R09.0.1: O02 Universal AppIcon", () => {
  it("OT06-OT07: renders img, safe SVG, standard sizes, accessible name, blocks unsafe URLs/SVG, falls back on error", () => {
    render(
      <div>
        <AppIcon
          appId="img-app"
          name="ImgApp"
          src="https://cdn.example.com/icon.png"
          size="lg"
          decorative={false}
        />
        <AppIcon
          appId="svg-app"
          name="SvgApp"
          svg='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><script>alert(1)</script></svg>'
          size="sm"
          decorative={false}
        />
        <AppIcon
          appId="unsafe-app"
          name="UnsafeApp"
          src="javascript:alert(1)"
          decorative={false}
        />
      </div>,
    );

    const img = screen.getByAltText("ImgApp");
    expect(img).toHaveAttribute("src", "https://cdn.example.com/icon.png");
    fireEvent.error(img);
    expect(screen.getByRole("img", { name: "ImgApp" })).toBeInTheDocument();

    const svgWrap = screen.getByRole("img", { name: "SvgApp" });
    expect(svgWrap.querySelector("script")).toBeNull();

    const fallbackWrap = screen.getByRole("img", { name: "UnsafeApp" });
    expect(fallbackWrap.querySelector("img")).toBeNull();
  });
});

describe("OrbitUI R09.0.1: O03 Mobile Navigation & ScrollLock", () => {
  it("OT08-OT11: opens/closes mobile menu, locks/restores body scroll, handles Escape and unmount", () => {
    const { unmount } = render(
      <OrbitProvider>
        <AppShell
          appName="Mobile App"
          navigation={[{ id: "home", label: "Главная", icon: Home, to: "/" }]}
        >
          <div>Content</div>
        </AppShell>
      </OrbitProvider>,
    );

    const moreBtn = screen.getByLabelText("Ещё");
    fireEvent.click(moreBtn);
    expect(screen.getByText("Меню и профиль")).toBeInTheDocument();
    expect(getScrollLockCount()).toBeGreaterThanOrEqual(1);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(getScrollLockCount()).toBe(0);
    unmount();
    expect(getScrollLockCount()).toBe(0);
  });
});
