import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  IdentityDesigner,
  IdentityIconPreview,
  type IconComposition,
} from "../src/components/IdentityDesigner";

const icon: IconComposition = {
  source: "initials",
  symbol: "AB",
  foreground: "#FFFFFF",
  background: "#0EA5B7",
  background_end: "#075985",
  fill: "linear",
  angle: 145,
  size: 52,
  stroke_width: 2,
  radius: 24,
  padding: 12,
  scale: 1,
  position_x: 50,
  position_y: 50,
  upload_id: null,
};

afterEach(cleanup);

it("renders live identity previews without mutating configuration", () => {
  const change = vi.fn();
  const original = JSON.stringify(icon);
  render(
    <IdentityDesigner
      value={icon}
      appName="Test App"
      onChange={change}
      onUpload={async () => ({ id: "test" })}
    />,
  );
  // Large + 4 sizes (16/32/48/64) + light/dark + tab/header/login/maskable = 11 previews
  expect(screen.getAllByRole("img", { name: "Предпросмотр иконки" }).length).toBeGreaterThanOrEqual(11);
  fireEvent.change(screen.getByLabelText("Буквы (1–3 символа)"), { target: { value: "CD" } });
  expect(change).toHaveBeenCalledWith({ ...icon, symbol: "CD" });
  expect(JSON.stringify(icon)).toBe(original);
});

it("previews library SVG with maskable safe bounds", () => {
  const { container } = render(
    <IdentityIconPreview
      value={{ ...icon, source: "library", symbol: "layers", size: 100, scale: 2, position_x: 0, position_y: 0 }}
      maskable
    />,
  );
  expect(container.querySelector("svg svg svg")).toBeTruthy();
  const extent = Number(container.querySelector("svg svg")?.getAttribute("width"));
  expect(extent).toBeLessThanOrEqual(80 / Math.SQRT2);
});
