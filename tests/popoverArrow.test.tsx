import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ActionMenu,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Popover,
  ProfileMenu,
  ServiceStatus,
  ServiceSwitcher,
  TooltipProvider,
  UserProfile,
} from "../src";

describe("Popover Arrow (ORBITUI_POPOVER_ARROW_01)", () => {
  it("T01: Popover does not render an arrow by default", () => {
    render(
      <Popover trigger={<button type="button">Open Default</button>}>
        <div>Default Popover Body</div>
      </Popover>,
    );
    fireEvent.click(screen.getByText("Open Default"));
    const content = screen.getByText("Default Popover Body").closest(".orb-popover");
    expect(content).toBeTruthy();
    expect(content?.getAttribute("data-orb-arrow")).toBeNull();
    expect(document.querySelector(".orb-popover-arrow")).toBeNull();
  });

  it("T02-T03: Popover renders arrow when showArrow={true} across all sides", () => {
    const sides = ["top", "right", "bottom", "left"] as const;
    for (const side of sides) {
      const { unmount } = render(
        <Popover showArrow side={side} trigger={<button type="button">Open {side}</button>}>
          <div>Body {side}</div>
        </Popover>,
      );
      fireEvent.click(screen.getByText(`Open ${side}`));
      const content = screen.getByText(`Body ${side}`).closest(".orb-popover");
      expect(content?.getAttribute("data-orb-arrow")).toBe("true");
      expect(content?.querySelector(".orb-popover-arrow")).toBeTruthy();
      unmount();
    }
  });

  it("T09-T10: ProfileMenu, UserProfile, ServiceSwitcher, ServiceStatus, and ActionMenu render arrow by default on desktop", () => {
    const { unmount: u1 } = render(
      <ProfileMenu
        userName="Иван Петров"
        onLogout={vi.fn()}
        trigger={<button type="button">Profile Trigger</button>}
      />,
    );
    fireEvent.click(screen.getByText("Profile Trigger"));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u1();

    const { unmount: u2 } = render(
      <UserProfile userName="Анна Смирнова" onLogout={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Профиль: Анна Смирнова/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u2();

    const { unmount: u3 } = render(
      <TooltipProvider>
        <ServiceSwitcher
          items={[{ name: "Foundation", url: "https://foundation.lybkov.ru", icon: "server", icon_svg: "" }]}
        />
      </TooltipProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Сервисы" }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u3();

    const { unmount: u4 } = render(
      <ServiceStatus state="healthy" problems={[]} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Состояние системы/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u4();

    const { unmount: u5 } = render(
      <ActionMenu
        trigger={<button type="button">Action Trigger</button>}
        actions={[{ id: "edit", label: "Edit", onSelect: vi.fn() }]}
      />,
    );
    fireEvent.click(screen.getByText("Action Trigger"));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u5();
  });

  it("T15: DropdownMenu does not render an arrow", () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button">Dropdown Trigger</button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    fireEvent.pointerDown(screen.getByText("Dropdown Trigger"));
    fireEvent.click(screen.getByText("Dropdown Trigger"));
    expect(document.querySelector(".orb-popover-arrow")).toBeNull();
  });
});
