export const DEFAULT_ACCENT_COLOR = "#1677FF";

export interface AccentPreset {
  id: string;
  label: string;
  hex: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { id: "blue", label: "Синий", hex: "#1677FF" },
  { id: "indigo", label: "Индиго", hex: "#6366F1" },
  { id: "violet", label: "Фиолетовый", hex: "#8B5CF6" },
  { id: "pink", label: "Розовый", hex: "#EC4899" },
  { id: "rose", label: "Малиновый", hex: "#F43F5E" },
  { id: "orange", label: "Оранжевый", hex: "#F97316" },
  { id: "amber", label: "Янтарный", hex: "#EAB308" },
  { id: "green", label: "Зелёный", hex: "#22C55E" },
  { id: "teal", label: "Бирюзовый", hex: "#14B8A6" },
  { id: "slate", label: "Сланцевый", hex: "#64748B" },
];

export function normalizeHexColor(input: string): string | null {
  const trimmed = input.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (!/^#[0-9A-Fa-f]{6}$/.test(withHash)) return null;
  return withHash.toUpperCase();
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.slice(1);
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function mixRgb(a: RGB, b: RGB, weightA: number): RGB {
  const w = Math.max(0, Math.min(1, weightA));
  return {
    r: a.r * w + b.r * (1 - w),
    g: a.g * w + b.g * (1 - w),
    b: a.b * w + b.b * (1 - w),
  };
}

function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h * 60, s, l };
}

function hslToRgb({ h, s, l }: HSL): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (h < 60) [rn, gn, bn] = [c, x, 0];
  else if (h < 120) [rn, gn, bn] = [x, c, 0];
  else if (h < 180) [rn, gn, bn] = [0, c, x];
  else if (h < 240) [rn, gn, bn] = [0, x, c];
  else if (h < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];
  return {
    r: (rn + m) * 255,
    g: (gn + m) * 255,
    b: (bn + m) * 255,
  };
}

function relativeLuminance({ r, g, b }: RGB): number {
  const linear = [r, g, b].map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lA = relativeLuminance(hexToRgb(hexA));
  const lB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickContrastingText(bgHex: string): "#FFFFFF" | "#101318" {
  return contrastRatio(bgHex, "#FFFFFF") >= contrastRatio(bgHex, "#101318")
    ? "#FFFFFF"
    : "#101318";
}

export interface DerivedAccentTokens {
  accent: string;
  accentInk: string;
  accentSolid: string;
  onAccent: string;
  accentSoft: string;
  buttonPrimaryBg: string;
  buttonPrimaryText: "#FFFFFF";
}

function deriveButtonPrimaryBg(normalizedHex: string): string {
  const baseHsl = rgbToHsl(hexToRgb(normalizedHex));
  let btnL = baseHsl.l;
  let bg = normalizedHex;
  // Keep primary button text #FFFFFF and darken background preserving hue until >= 4.75:1
  while (btnL > 0.05 && contrastRatio(bg, "#FFFFFF") < 4.75) {
    btnL -= 0.01;
    bg = rgbToHex(hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: btnL }));
  }
  return bg;
}

export function deriveAccentTokens(
  hex: string,
  resolvedTheme: "light" | "dark",
): DerivedAccentTokens {
  const normalized = normalizeHexColor(hex) ?? DEFAULT_ACCENT_COLOR;
  const baseRgb = hexToRgb(normalized);
  const baseHsl = rgbToHsl(baseRgb);

  if (resolvedTheme === "light") {
    const surfaceBg = "#F7F8FB";
    const inkSurface = "#E8EBF0";
    const softRgb = mixRgb(baseRgb, { r: 255, g: 255, b: 255 }, 0.14);
    const accentSoft = rgbToHex(softRgb);

    let inkL = Math.min(baseHsl.l, 0.45);
    let accentInk = rgbToHex(hslToRgb({ h: baseHsl.h, s: Math.min(1, baseHsl.s * 1.05), l: inkL }));
    while (
      inkL > 0.05 &&
      (contrastRatio(accentInk, accentSoft) < 4.75 || contrastRatio(accentInk, inkSurface) < 4.75)
    ) {
      inkL -= 0.01;
      accentInk = rgbToHex(hslToRgb({ h: baseHsl.h, s: Math.min(1, baseHsl.s * 1.05), l: inkL }));
    }

    // Ensure accentSolid has >= 3:1 vs light surface and >= 4.5:1 with onAccent (#FFFFFF or #101318)
    let solidL = baseHsl.l;
    let accentSolid = normalized;
    let onAccent: "#FFFFFF" | "#101318" = pickContrastingText(accentSolid);
    while (
      solidL > 0.05 &&
      (contrastRatio(accentSolid, surfaceBg) < 3.05 ||
        contrastRatio(accentSolid, onAccent) < 4.75)
    ) {
      solidL -= 0.01;
      accentSolid = rgbToHex(hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: solidL }));
      onAccent = pickContrastingText(accentSolid);
    }

    return {
      accent: normalized,
      accentInk,
      accentSolid,
      onAccent,
      accentSoft,
      buttonPrimaryBg: deriveButtonPrimaryBg(normalized),
      buttonPrimaryText: "#FFFFFF",
    };
  }

  // Dark theme
  const darkSurface = "#27292D";
  const softRgb = mixRgb(baseRgb, { r: 30, g: 32, b: 35 }, 0.22);
  const accentSoft = rgbToHex(softRgb);

  let darkAccentL = Math.max(baseHsl.l, 0.62);
  let accent = rgbToHex(hslToRgb({ h: baseHsl.h, s: Math.min(1, baseHsl.s * 0.95), l: darkAccentL }));
  while (darkAccentL < 0.92 && contrastRatio(accent, darkSurface) < 4.5) {
    darkAccentL += 0.01;
    accent = rgbToHex(hslToRgb({ h: baseHsl.h, s: Math.min(1, baseHsl.s * 0.95), l: darkAccentL }));
  }

  let inkL = Math.max(baseHsl.l, 0.7);
  let accentInk = rgbToHex(hslToRgb({ h: baseHsl.h, s: Math.min(1, baseHsl.s * 0.9), l: inkL }));
  while (
    inkL < 0.96 &&
    (contrastRatio(accentInk, accentSoft) < 4.75 || contrastRatio(accentInk, "#2D2F33") < 4.75)
  ) {
    inkL += 0.01;
    accentInk = rgbToHex(hslToRgb({ h: baseHsl.h, s: Math.min(1, baseHsl.s * 0.9), l: inkL }));
  }

  const accentSolid = accentInk;
  const onAccent = pickContrastingText(accentSolid);

  return {
    accent,
    accentInk,
    accentSolid,
    onAccent,
    accentSoft,
    buttonPrimaryBg: deriveButtonPrimaryBg(normalized),
    buttonPrimaryText: "#FFFFFF",
  };
}

const ACCENT_CSS_VARS = [
  "--accent",
  "--accent-ink",
  "--accent-solid",
  "--on-accent",
  "--accent-soft",
  "--button-primary-bg",
  "--button-primary-text",
] as const;

export function applyAccentTokensToDom(
  accentHex: string | null,
  resolvedTheme: "light" | "dark",
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const normalized = accentHex ? normalizeHexColor(accentHex) : null;
  if (!normalized || normalized === DEFAULT_ACCENT_COLOR) {
    for (const v of ACCENT_CSS_VARS) {
      root.style.removeProperty(v);
    }
    if (!normalized) {
      root.removeAttribute("data-accent");
    } else {
      root.setAttribute("data-accent", normalized);
    }
    return;
  }

  const tokens = deriveAccentTokens(normalized, resolvedTheme);
  root.setAttribute("data-accent", normalized);
  root.style.setProperty("--accent", tokens.accent);
  root.style.setProperty("--accent-ink", tokens.accentInk);
  root.style.setProperty("--accent-solid", tokens.accentSolid);
  root.style.setProperty("--on-accent", tokens.onAccent);
  root.style.setProperty("--accent-soft", tokens.accentSoft);
  root.style.setProperty("--button-primary-bg", tokens.buttonPrimaryBg);
  root.style.setProperty("--button-primary-text", tokens.buttonPrimaryText);
}
