import { render, screen } from "@testing-library/react";
import { Home, Shield } from "lucide-react";
import { describe, expect, it } from "vitest";
import {
  AppShell,
  AuthScreen,
  Checkbox,
  IconButton,
  OrbitProvider,
  SectionCard,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "../src";

describe("OrbitUI mobile acceptance fixes", () => {
  it("renders AuthScreen heading with responsive wrapping classes (F001)", () => {
    render(
      <OrbitProvider>
        <AuthScreen appName="Восстановление пароля" />
      </OrbitProvider>,
    );
    const h1 = screen.getByRole("heading", { level: 1, name: "Восстановление пароля" });
    expect(h1.className).toContain("orb:break-words");
    expect(h1.className).toContain("orb:text-[24px]");
  });

  it("ensures >=44px mobile touch-target classes on Switch, IconButton, Checkbox, and TabsTrigger (F007)", () => {
    render(
      <OrbitProvider>
        <Switch checked={false} onCheckedChange={() => {}} aria-label="Test switch" />
        <IconButton size="sm" aria-label="Test icon">
          <Home size={14} />
        </IconButton>
        <Checkbox checked={false} onCheckedChange={() => {}} aria-label="Test checkbox" />
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Tab A</TabsTrigger>
          </TabsList>
        </Tabs>
      </OrbitProvider>,
    );
    expect(screen.getByRole("switch", { name: "Test switch" }).className).toContain("orb:min-h-[44px]");
    expect(screen.getByRole("button", { name: "Test icon" }).className).toContain("orb:min-h-[44px]");
    expect(screen.getByRole("checkbox", { name: "Test checkbox" }).className).toContain("orb:min-h-[44px]");
    expect(screen.getByRole("tab", { name: "Tab A" }).className).toContain("orb:min-h-[44px]");
  });

  it("protects SectionCard heading from mid-word squeeze beside actions without hardcoded min-w (F009)", () => {
    render(
      <OrbitProvider>
        <SectionCard title="Последние события безопасности" actions={<button type="button">Журнал</button>}>
          <div>Body</div>
        </SectionCard>
      </OrbitProvider>,
    );
    const h3 = screen.getByRole("heading", { level: 3, name: "Последние события безопасности" });
    const headerRow = h3.parentElement?.parentElement?.parentElement;
    expect(headerRow?.className).toContain("orb:flex-col");
    expect(headerRow?.className).toContain("orb:min-[480px]:flex-row");
    expect(h3.parentElement?.parentElement?.className).not.toContain("orb:min-w-[160px]");
  });

  it("collapses AppShell sidebar on tablet width even when sidebarCollapsed prop is false without mutating user preference (F008)", () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("768px") && query.includes("1023px"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    try {
      let prefCalled = false;
      render(
        <OrbitProvider>
          <AppShell
            appName="Auth"
            sidebarCollapsed={false}
            onSidebarCollapsedChange={() => {
              prefCalled = true;
            }}
            navigation={[{ id: "overview", label: "Обзор", icon: Home, to: "/admin" }]}
          >
            <div>Content</div>
          </AppShell>
        </OrbitProvider>,
      );
      const aside = screen.getByLabelText("Основная навигация");
      expect(aside.className).toContain("orb:w-[82px]");
      expect(prefCalled).toBe(false);
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it("supports landscape sidebar scrolling and mobile nav wrapping in AppShell (F002/F003)", () => {
    render(
      <OrbitProvider>
        <AppShell
          appName="Auth"
          navigation={[
            { id: "overview", label: "Обзор", icon: Home, to: "/admin" },
            { id: "security", label: "Безопасность", icon: Shield, to: "/admin/sessions" },
          ]}
        >
          <div>Content</div>
        </AppShell>
      </OrbitProvider>,
    );
    const aside = screen.getByLabelText("Основная навигация");
    expect(aside.className).toContain("orb:[@media(max-height:540px)]:overflow-y-auto");
    const mobileNav = screen.getByLabelText("Мобильная навигация");
    expect(mobileNav.innerHTML).toContain("orb:line-clamp-2");
  });
});
