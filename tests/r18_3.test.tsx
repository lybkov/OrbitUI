import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AppIcon,
  ColorPicker,
  IdentityDesigner,
  IdentityIconPreview,
  OrbitProvider,
  createDefaultEcosystemIcon,
} from "../src/index";

afterEach(cleanup);

describe("OrbitUI 0.26.1 R18.3 — ColorPicker, AppIcon fidelity, Preview parity", () => {
  it("F99: ColorPicker opens OrbitUI Popover, selects swatch, updates via hue slider and manual HEX", () => {
    const onChange = vi.fn();
    render(
      <OrbitProvider>
        <ColorPicker label="Цвет темы" value="#0F172A" onChange={onChange} />
      </OrbitProvider>,
    );

    const hexInput = screen.getByLabelText("Цвет темы") as HTMLInputElement;
    expect(hexInput.value).toBe("#0F172A");

    fireEvent.change(hexInput, { target: { value: "#34d399" } });
    expect(onChange).toHaveBeenLastCalledWith("#34D399");

    // Open Popover via visual swatch button
    fireEvent.click(screen.getByRole("button", { name: "Цвет темы палитра" }));
    expect(screen.getByTestId("orbit-color-picker-popover")).toBeInTheDocument();

    // Pick a curated swatch
    fireEvent.click(screen.getByRole("button", { name: "Выбрать цвет #818CF8" }));
    expect(onChange).toHaveBeenLastCalledWith("#818CF8");

    // Adjust hue slider
    const hueSlider = screen.getByLabelText("Цвет темы тон");
    fireEvent.change(hueSlider, { target: { value: "200" } });
    expect(onChange).toHaveBeenCalled();

    // Invalid manual HEX reverts on blur
    fireEvent.change(hexInput, { target: { value: "#ZZZ" } });
    fireEvent.blur(hexInput);
    expect(hexInput.value).toBe("#0F172A");
  });

  it("F99/F101: IdentityDesigner reuses universal ColorPicker and clamps maskable preview identically to backend", () => {
    const onChange = vi.fn();
    const icon = createDefaultEcosystemIcon("rocket", "indigo");
    render(
      <OrbitProvider>
        <IdentityDesigner
          value={icon}
          appName="Demo"
          onChange={onChange}
          onUpload={async () => ({ id: "up-1" })}
        />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Цвет символа палитра" }));
    expect(screen.getByTestId("orbit-color-picker-popover")).toBeInTheDocument();

    const extreme = { ...icon, size: 50, scale: 1, padding: 0, position_x: 100, position_y: 80 };
    const { container } = render(<IdentityIconPreview value={extreme} size={64} maskable />);
    const nested = container.querySelector("svg svg");
    expect(nested).not.toBeNull();
    const extent = 50;
    const offset = 40 - extent / Math.SQRT2;
    const xRaw = 50 + offset;
    const yRaw = 50 + offset;
    const dist = Math.hypot(xRaw - 50, yRaw - 50);
    const expectedX = 50 + ((xRaw - 50) * offset) / dist - extent / 2;
    expect(Number(nested?.getAttribute("x"))).toBeCloseTo(expectedX, 3);
  });

  it("F105: AppIcon renders dynamic src without fallback gradient background and restores fallback on error", () => {
    const { container } = render(
      <AppIcon
        appId="foundation"
        name="Foundation"
        src="/api/v1/identity/resources/rev123/light-icon.svg"
        size="sm"
        decorative={false}
      />,
    );
    const wrapper = container.querySelector("[data-app-id='foundation']") as HTMLElement;
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute("src")).toBe("/api/v1/identity/resources/rev123/light-icon.svg");
    expect(wrapper.style.backgroundImage).toBe("");

    fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    expect(wrapper.style.backgroundImage).toContain("linear-gradient");
  });
});
