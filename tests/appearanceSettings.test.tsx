import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppearanceSettings, OrbitProvider } from "../src";

afterEach(() => {
  if (typeof window !== "undefined" && typeof window.localStorage?.clear === "function") {
    window.localStorage.clear();
  }
  document.documentElement.className = "";
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-density");
});

describe("AppearanceSettings standard", () => {
  it("renders theme preview cards, accent picker, SegmentedControl density and effect switches without account sync note by default", () => {
    const onChange = vi.fn();
    render(
      <OrbitProvider>
        <AppearanceSettings onChange={onChange} />
      </OrbitProvider>,
    );

    expect(screen.getByText("Оформление")).toBeInTheDocument();
    expect(screen.getByText("Тема, акцентный цвет, плотность и визуальные эффекты")).toBeInTheDocument();

    // APP-01: 3 theme cards
    const lightBtn = screen.getByRole("button", { name: "Светлая" });
    const darkBtn = screen.getByRole("button", { name: "Тёмная" });
    const sysBtn = screen.getByRole("button", { name: "Системная" });
    fireEvent.click(darkBtn);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ theme: "dark" }));
    fireEvent.click(lightBtn);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ theme: "light" }));
    fireEvent.click(sysBtn);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ theme: "system" }));
    expect(screen.queryByText(/синхронизируется между устройствами/)).not.toBeInTheDocument();

    // APP-03/04/05: preset accent, custom HEX via popover, reset
    fireEvent.click(screen.getByRole("button", { name: "Свой цвет" }));
    const hexInput = screen.getByPlaceholderText("#1677FF");
    fireEvent.change(hexInput, { target: { value: "#722ED1" } });
    fireEvent.click(screen.getByRole("button", { name: "Применить" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ accentColor: "#722ED1" }));
    fireEvent.click(screen.getByRole("button", { name: "Сбросить" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ accentColor: null }));

    // APP-06: SegmentedControl density (no Select)
    const compactBtn = screen.getByRole("button", { name: "Компактная" });
    const wideBtn = screen.getByRole("button", { name: "Широкая" });
    fireEvent.click(compactBtn);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ density: "compact" }));
    fireEvent.click(wideBtn);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ density: "wide" }));

    // APP-07/08: glass & animations switches
    fireEvent.click(screen.getByRole("switch", { name: "Эффект матового стекла" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ glassEffects: false }));
    fireEvent.click(screen.getByRole("switch", { name: "Плавные переходы" }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ animations: false }));
  });

  it("shows syncNote only when explicitly provided by host application", () => {
    render(
      <OrbitProvider>
        <AppearanceSettings syncNote="Синхронизируется с профилем" />
      </OrbitProvider>,
    );
    expect(screen.getByText(/Синхронизируется с профилем/)).toBeInTheDocument();
  });
});
