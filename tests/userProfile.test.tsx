import { fireEvent, render, screen, within } from "@testing-library/react";
import { Home } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, OrbitProvider, UserProfile, type AppNavItem } from "../src";

const nav: AppNavItem[] = [{ id: "home", label: "Главная", to: "/", icon: Home }];

describe("UserProfile", () => {
  it("renders name role avatar edit and logout", () => {
    const onLogout = vi.fn();
    const onEdit = vi.fn();
    render(
      <OrbitProvider>
        <UserProfile
          userName="Андрей"
          roleLabel="Владелец"
          avatarUrl="https://example.test/a.png"
          onLogout={onLogout}
          onEditProfile={onEdit}
        />
      </OrbitProvider>,
    );
    const trigger = screen.getByRole("button", { name: /Профиль: Андрей/ });
    expect(within(trigger).getByText("Владелец")).toBeInTheDocument();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Редактировать профиль" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Профиль: Андрей/ }));
    fireEvent.click(screen.getByRole("button", { name: "Выйти" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("AppShell places settings above UserProfile and forwards edit/logout", () => {
    const onLogout = vi.fn();
    const onEdit = vi.fn();
    render(
      <OrbitProvider>
        <AppShell
          appName="My"
          navigation={nav}
          settingsPath="/settings"
          activePath="/"
          user={{ name: "Андрей", roleLabel: "Владелец", avatarUrl: null }}
          onLogout={onLogout}
          onEditProfile={onEdit}
        >
          <div>Content</div>
        </AppShell>
      </OrbitProvider>,
    );
    const aside = screen.getByRole("complementary", { name: "Основная навигация" });
    const buttons = Array.from(aside.querySelectorAll("button")).map((b) =>
      (b.getAttribute("aria-label") || b.textContent || "").trim(),
    );
    const settingsIdx = buttons.findIndex((t) => t.includes("Настройки"));
    const profileIdx = buttons.findIndex((t) => t.includes("Андрей"));
    expect(settingsIdx).toBeGreaterThan(-1);
    expect(profileIdx).toBe(settingsIdx + 1);

    fireEvent.click(within(aside).getByRole("button", { name: /Профиль: Андрей/ }));
    fireEvent.click(screen.getByRole("button", { name: "Редактировать профиль" }));
    expect(onEdit).toHaveBeenCalled();
  });
});
