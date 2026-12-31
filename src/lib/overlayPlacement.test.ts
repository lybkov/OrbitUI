import { describe, expect, it } from "vitest";
import { chooseOverlaySide } from "./overlayPlacement";

describe("chooseOverlaySide", () => {
  const space = { top: 180, right: 350, bottom: 220, left: 140 };

  it("uses a lateral side when neither vertical direction can fit", () => {
    expect(chooseOverlaySide("bottom", { mode: "auto" }, space, 280, 300, 900, 600)).toBe("right");
  });

  it("prefers the requested side when multiple candidates fit", () => {
    expect(chooseOverlaySide("bottom", { mode: "auto" }, space, 280, 180, 900, 600)).toBe("bottom");
  });

  it("respects the allowed directions and prioritizes the largest usable area", () => {
    const placement = { mode: "auto", allowedSides: ["top", "left"] } as const;
    expect(chooseOverlaySide("bottom", placement, space, 280, 300, 900, 600)).toBe("top");
  });

  it("keeps the fixed side while it has usable space", () => {
    expect(chooseOverlaySide("bottom", { mode: "fixed" }, space, 280, 300, 900, 600)).toBe("bottom");
  });

  it("uses another permitted side when the fixed side has no usable space", () => {
    const placement = { mode: "fixed", allowedSides: ["bottom", "left"] } as const;
    expect(chooseOverlaySide("bottom", placement, { ...space, bottom: 0 }, 280, 300, 900, 600)).toBe("left");
  });
});
