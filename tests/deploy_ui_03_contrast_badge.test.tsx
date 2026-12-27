/// <reference types="vite/client" />
import css from "../src/tokens/tokens.css?inline";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ACCENT_PRESETS,
  Badge,
  Button,
  DateTile,
  IconButton,
  applyAccentTokensToDom,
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
      ...Array.from({ length: 2048 }, (_, i) =>
        "#" + ((i * 0x9e3779) % 0x1000000).toString(16).padStart(6, "0")),
      "#FB2411", "#9B03FA", "#777777", "#767676", "#818CF8",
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
      "#7B80F5",
      "#86EFAC",
      "#F9A8D4",
      "#4338CA",
    ];
    for (const theme of ["light", "dark"] as const) {
      for (const hex of colors) {
        const tokens = deriveAccentTokens(hex, theme);
        expect(tokens.buttonPrimaryText).toBe("#FFFFFF");
        expect(contrastRatio(tokens.buttonPrimaryBg, "#FFFFFF")).toBeGreaterThanOrEqual(4.75);
        expect(contrastRatio(tokens.accentSolid, tokens.onAccent)).toBeGreaterThanOrEqual(4.75);
        expect(contrastRatio(tokens.accentInk, tokens.accentSoft)).toBeGreaterThanOrEqual(4.75);
        expect(contrastRatio(tokens.accentInk, theme === "light" ? "#E8EBF0" : "#2D2F33"))
          .toBeGreaterThanOrEqual(4.75);
      }
    }
  });

  it("tokens.css keeps --button-primary-text white and decouples --button-danger-text from --on-accent", () => {
    expect(css).not.toContain("--button-danger-text: var(--on-accent)");
    expect(css).toContain("--button-primary-bg: #0965df;");
    expect(css).toContain("--button-primary-text: #ffffff;");
    expect(css).toContain("--button-danger-text: #ffffff;");
    expect(css).toContain("--button-danger-text: #101318;");
  });
});

it("updates the shared tokens for mounted controls without local colors", () => {
  const view = render(<>
    <Button variant="primary">Save</Button>
    <IconButton active aria-label="Selected"><svg /></IconButton>
    <DateTile date="2026-01-01" isToday />
  </>);
  const root = document.documentElement;
  try {
    for (const theme of ["light", "dark"] as const) {
      applyAccentTokensToDom("#FFFFFF", theme);
      const tokens = deriveAccentTokens("#FFFFFF", theme);
      expect(root.style.getPropertyValue("--button-primary-bg")).toBe(tokens.buttonPrimaryBg);
      expect(root.style.getPropertyValue("--button-primary-text")).toBe("#FFFFFF");
      expect(root.style.getPropertyValue("--on-accent")).toBe(tokens.onAccent);
      expect(root.style.getPropertyValue("--accent-ink")).toBe(tokens.accentInk);
      if (theme === "light") {
        expect(root.style.getPropertyValue("--accent")).toBe("#FFFFFF");
      }
      expect(screen.getByText("Save").className).toContain("var(--button-primary-text)");
      expect(screen.getByLabelText("Selected").className).toContain("var(--accent-ink)");
      expect(view.container.querySelector("[aria-hidden=true]")?.className).toContain("var(--accent-ink)");
    }
  } finally {
    applyAccentTokensToDom(null, "light");
  }
});
