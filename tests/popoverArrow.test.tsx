import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  AccentColorPicker,
  ActionMenu,
  ColorPicker,
  DatePicker,
  DateRangePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  MultiSelect,
  OrbitProvider,
  Popover,
  ProfileMenu,
  ServiceStatus,
  ServiceSwitcher,
  TimePicker,
  TimezoneSelect,
  TooltipProvider,
  UserProfile,
} from "../src";
import { FilterPanel } from "../src/components/FilterPanel";

describe("Popover Arrow (ORBITUI_POPOVER_ARROW_01 / 01.2)", () => {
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

  it("T06-T09: ColorPicker, AccentColorPicker, DatePicker, DateRangePicker, TimePicker, and FilterPanel render arrow by default and allow showArrow={false}", () => {
    const { unmount: u1 } = render(
      <ColorPicker value="#1677FF" onChange={vi.fn()} label="Цвет" />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Цвет палитра/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u1();

    const { unmount: u1Off } = render(
      <ColorPicker value="#1677FF" onChange={vi.fn()} label="Цвет без стрелки" showArrow={false} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Цвет без стрелки палитра/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeNull();
    u1Off();

    const { unmount: u2 } = render(
      <OrbitProvider>
        <AccentColorPicker />
      </OrbitProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Свой цвет/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u2();

    const { unmount: u3 } = render(
      <DatePicker value={null} onChange={vi.fn()} aria-label="Дата" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Дата" }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u3();

    const { unmount: u4 } = render(
      <DateRangePicker
        value={{ kind: "preset", id: "7d", range: { from: "2026-12-20", to: "2026-12-27" } }}
        onChange={vi.fn()}
        timeZone="UTC"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /7 дней|Период/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u4();

    const { unmount: u5 } = render(
      <TimePicker value="09:00" onChange={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Быстро" }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u5();

    const { unmount: u6 } = render(
      <FilterPanel activeCount={0}>
        <div>Фильтр контент</div>
      </FilterPanel>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Фильтры/i }));
    expect(document.querySelector(".orb-popover-arrow")).toBeTruthy();
    u6();
  });

  it("T10-T12: ProfileMenu, UserProfile, ServiceSwitcher, ServiceStatus, and ActionMenu render arrow by default on desktop", () => {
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

  it("T14: DropdownMenu, MultiSelect, and TimezoneSelect do not render an arrow", () => {
    const { unmount: u1 } = render(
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
    u1();

    const { unmount: u2 } = render(
      <MultiSelect
        options={[{ value: "a", label: "Alpha" }]}
        value={[]}
        onChange={vi.fn()}
        placeholder="Выбрать..."
      />,
    );
    fireEvent.click(screen.getByText("Выбрать..."));
    expect(document.querySelector(".orb-popover-arrow")).toBeNull();
    u2();

    const { unmount: u3 } = render(
      <TimezoneSelect value="UTC" onValueChange={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    expect(document.querySelector(".orb-popover-arrow")).toBeNull();
    u3();
  });
});
