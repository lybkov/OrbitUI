import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ACCENT_PRESETS,
  Badge,
  contrastRatio,
  deriveAccentTokens,
} from "../src";

describe("DEPLOY_UI_03: Badge alignment & WCAG AA accent contrast", () => {
  it("Badge does not force orb:self-start so flex items-center works", () => {
    render(<Badge tone="neutral">Очередь: 0</Badge>);
    const el = screen.getByText("Очередь: 0");
    expect(el.className).not.toContain("orb:self-start");
  });

  it("deriveAccentTokens guarantees >= 4.75:1 contrast for presets and dark/light HEX in both themes", () => {
    const colors = [
      ...ACCENT_PRESETS.map((p) => p.hex),
      "#000000",
      "#101318",
      "#1E293B",
      "#0F172A",
      "#7F1D1D",
      "#064E3B",
      "#FFFFFF",
      "#FACC15",
      "#A3E635",
    ];
    for (const theme of ["light", "dark"] as const) {
      for (const hex of colors) {
        const tokens = deriveAccentTokens(hex, theme);
        expect(contrastRatio(tokens.accentSolid, tokens.onAccent)).toBeGreaterThanOrEqual(4.75);
        expect(contrastRatio(tokens.accentInk, tokens.accentSoft)).toBeGreaterThanOrEqual(4.75);
      }
    }
  });

  it("tokens.css decouples --button-danger-text from --on-accent", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../src/tokens/tokens.css"), "utf8");
    expect(css).not.toContain("--button-danger-text: var(--on-accent)");
    expect(css).toContain("--button-danger-text: #ffffff;");
    expect(css).toContain("--button-danger-text: #101318;");
  });
});
