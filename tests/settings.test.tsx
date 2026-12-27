import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Server } from "lucide-react";
import {
  AppShell,
  SettingsRegistry,
  SettingsPage,
  AppearanceSettings,
  SessionSettings,
  SecretInput,
  OrbitProvider,
} from "../src";
describe("Central settings standard", () => {
  it("registers the reserved diagnostics section through capabilities", () => {
    const registry = new SettingsRegistry({diagnostics:true});
    expect(registry.get("diagnostics")?.group).toBe("maintenance");
    expect(registry.searchEntries(id=>id,()=>{}).some(entry=>entry.title === "Диагностика")).toBe(true);
  });
  it("always registers standard sections and conditions auth/notifications without application styling", () => {
    expect(new SettingsRegistry().sections.map((s) => s.id)).toEqual([
      "appearance",
      "general",
      "system",
      "about",
    ]);
    expect(
      new SettingsRegistry({
        authenticated: true,
        auth: true,
        notifications: true,
      }).sections.map((s) => s.id),
    ).toEqual([
      "appearance",
      "general",
      "security",
      "auth",
      "notifications",
      "system",
      "about",
    ]);
    expect(
      () =>
        new SettingsRegistry({}, [
          {
            id: "appearance",
            title: "Override",
            description: "",
            icon: Server,
            tone: "accent",
            group: "application",
            order: 1,
          },
        ]),
    ).toThrow();
  });
  it("groups, filters, preserves deep href and navigates to a section", () => {
    const navigate = vi.fn();
    const registry = new SettingsRegistry({ auth: true });
    render(
      <SettingsPage
        registry={registry}
        href={(id) => "/settings/" + id}
        onNavigate={navigate}
        renderSection={() => null}
      />,
    );
    expect(screen.getByRole("link", { name: /Авторизация/ })).toHaveAttribute(
      "href",
      "/settings/auth",
    );
    expect(screen.queryByLabelText("Поиск настроек")).not.toBeInTheDocument();
    expect(screen.getByRole("link",{name:/Оформление/})).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: /Авторизация/ }));
    expect(navigate).toHaveBeenCalledWith("auth");
    expect(
      registry
        .searchEntries((id) => "/settings/" + id, navigate)
        .every((e) => e.kind === "setting"),
    ).toBe(true);
  });
  it("renders deep section, back, dirty state and useful unknown route", () => {
    const navigate = vi.fn();
    const registry = new SettingsRegistry();
    const view = render(
      <SettingsPage
        registry={registry}
        activeId="general"
        dirty
        onNavigate={navigate}
        href={(id) => id}
        renderSection={() => "Content"}
      />,
    );
    expect(screen.getByText("Есть несохранённые изменения")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Назад к настройкам" }));
    expect(navigate).toHaveBeenCalledWith(null);
    view.rerender(
      <SettingsPage
        registry={registry}
        activeId="missing"
        onNavigate={navigate}
        href={(id) => id}
        renderSection={() => null}
      />,
    );
    expect(screen.getByText("Раздел настроек не найден")).toBeVisible();
  });
  it("uses existing appearance controls and emits a complete preference payload", async () => {
    const change = vi.fn();
    render(
      <OrbitProvider>
        <AppearanceSettings onChange={change} />
      </OrbitProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Тёмная" }));
    expect(change).toHaveBeenLastCalledWith(
      expect.objectContaining({
        theme: "dark",
        density: expect.any(String),
        animations: expect.any(Boolean),
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Компактная" }));
    expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ density: "compact" }));
    fireEvent.click(screen.getByRole("switch", { name: "Плавные переходы" }));
    expect(change).toHaveBeenCalled();
  });
  it("never returns existing secrets and only renders supported session actions", () => {
    const change = vi.fn();
    render(
      <>
        <SecretInput label="API key" configured value="" onChange={change} />
        <SessionSettings subject="owner" />
      </>,
    );
    expect(screen.getByLabelText("API key")).toHaveAttribute(
      "type",
      "password",
    );
    expect(
      screen.queryByRole("button", { name: "Выйти из аккаунта" }),
    ).not.toBeInTheDocument();
  });
});

it("keeps the mandatory service menu even with the deprecated showServiceSwitcher=false",()=>{
 render(<OrbitProvider><AppShell showServiceSwitcher={false}>Content</AppShell></OrbitProvider>);
 expect(screen.getAllByRole("button",{name:"Application — сервисы"}).length).toBeGreaterThan(0);
});
