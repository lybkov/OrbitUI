import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ORBIT_GEOMETRY_AVATARS,
  ORBIT_GEOMETRY_CATEGORIES,
  OrbitGeometryAvatar,
  getOrbitGeometryAvatar,
  getOrbitGeometryDataUri,
} from "../src";

describe("Orbit Geometry avatar collection", () => {
  it("contains exactly 48 unique SVG avatars across 6 categories (8 each)", () => {
    expect(ORBIT_GEOMETRY_CATEGORIES).toHaveLength(6);
    expect(ORBIT_GEOMETRY_AVATARS).toHaveLength(48);

    const ids = new Set(ORBIT_GEOMETRY_AVATARS.map((item) => item.id));
    expect(ids.size).toBe(48);

    const svgs = new Set(ORBIT_GEOMETRY_AVATARS.map((item) => item.svg));
    expect(svgs.size).toBe(48);

    for (const category of ORBIT_GEOMETRY_CATEGORIES) {
      const items = ORBIT_GEOMETRY_AVATARS.filter((item) => item.category === category.id);
      expect(items).toHaveLength(8);
    }
  });

  it("uses clean Bauhaus SVG markup without external URLs, filters, or shadows", () => {
    for (const item of ORBIT_GEOMETRY_AVATARS) {
      expect(item.svg).toContain('viewBox="0 0 64 64"');
      const withoutXmlns = item.svg.replace('xmlns="http://www.w3.org/2000/svg"', "");
      expect(withoutXmlns).not.toMatch(/https?:\/\//i);
      expect(item.svg).not.toContain("<filter");
      expect(item.svg).not.toContain("feDropShadow");
      expect(item.svg).not.toContain("linearGradient");
      expect(item.svg).not.toContain("radialGradient");
    }
  });

  it("resolves avatar metadata, data URI, and renders OrbitGeometryAvatar", () => {
    const first = getOrbitGeometryAvatar("geometry-abstract-01");
    expect(first?.label).toBe("Баухаус круг");
    expect(getOrbitGeometryAvatar("unknown")).toBeUndefined();

    const dataUri = getOrbitGeometryDataUri("geometry-space-01");
    expect(dataUri?.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);

    render(<OrbitGeometryAvatar id="geometry-animals-01" size="xs" />);
    const img = screen.getByRole("img", { name: "Лиса" });
    expect(img).toBeInTheDocument();
  });
});
