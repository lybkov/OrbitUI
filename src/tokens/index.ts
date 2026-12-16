export type OrbitDensity = "compact" | "normal" | "comfortable";
export type OrbitRadius = "xs" | "sm" | "md" | "lg" | "xl" | "panel" | "hero" | "pill";
export type OrbitShadow = "none" | "subtle" | "elevated" | "floating";
export type OrbitSemanticTone = "primary" | "success" | "warning" | "danger" | "info" | "neutral";
export type OrbitIconSize = "sm" | "md" | "lg";

export const ORBIT_SPACING = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
  12: 48,
} as const;

export const ORBIT_RADII = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  panel: 24,
  hero: 32,
  pill: 9999,
  control: 8,
  card: 12,
  modal: 24,
} as const;

export const ORBIT_DENSITY_METRICS = {
  compact: { cardPadding: 12, cardGap: 12, sectionGap: 16, buttonHeight: 32, inputHeight: 36 },
  normal: { cardPadding: 16, cardGap: 16, sectionGap: 24, buttonHeight: 40, inputHeight: 40 },
  comfortable: { cardPadding: 24, cardGap: 24, sectionGap: 32, buttonHeight: 48, inputHeight: 48 },
} as const;

export const ORBIT_ICON_SIZES = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export const ORBIT_TYPOGRAPHY = {
  pageTitle: { size: 28, lineHeight: 34, weight: 600 },
  sectionTitle: { size: 20, lineHeight: 26, weight: 600 },
  cardTitle: { size: 16, lineHeight: 22, weight: 600 },
  body: { size: 14, lineHeight: 20, weight: 400 },
  caption: { size: 12, lineHeight: 16, weight: 400 },
  metric: { size: 28, lineHeight: 32, weight: 600 },
  mono: { size: 13, lineHeight: 18, weight: 400 },
} as const;

export const ORBIT_CSS_VARS = {
  bg: "var(--bg)",
  workspace: "var(--workspace)",
  surface: "var(--surface)",
  raised: "var(--raised)",
  input: "var(--input)",
  text: "var(--text)",
  heading: "var(--heading)",
  secondary: "var(--secondary)",
  muted: "var(--muted)",
  border: "var(--border)",
  divider: "var(--divider)",
  primary: "var(--primary)",
  accent: "var(--accent)",
  accentInk: "var(--accent-ink)",
  accentSolid: "var(--accent-solid)",
  accentSoft: "var(--accent-soft)",
  onAccent: "var(--on-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  info: "var(--info)",
  neutral: "var(--neutral)",
  pad: "var(--pad)",
  gap: "var(--gap)",
  sectionGap: "var(--section-gap)",
  pagePaddingInline: "var(--page-padding-inline)",
  pagePaddingTop: "var(--page-padding-top)",
  controlRadius: "var(--control-radius)",
  cardRadius: "var(--card-radius)",
  modalRadius: "var(--modal-radius)",
  shadowNone: "var(--shadow-none)",
  shadowSubtle: "var(--shadow-subtle)",
  shadowElevated: "var(--shadow-elevated)",
  shadowFloating: "var(--shadow-floating)",
  buttonHeight: "var(--button-h)",
  inputHeight: "var(--input-h)",
  fontSans: "var(--font-sans)",
  fontMono: "var(--font-mono)",
} as const;

export const ORBIT_TOKENS = {
  spacing: ORBIT_SPACING,
  radii: ORBIT_RADII,
  density: ORBIT_DENSITY_METRICS,
  iconSizes: ORBIT_ICON_SIZES,
  typography: ORBIT_TYPOGRAPHY,
  cssVars: ORBIT_CSS_VARS,
} as const;
