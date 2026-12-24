import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  IdentityDesigner,
  IdentityIconPreview,
  createDefaultEcosystemIcon,
  type IconComposition,
  type IdentityAccentConfig,
  type IdentityThemeIcons,
} from "../src/components/IdentityDesigner";
import { ThemeProvider, setDocumentThemeColor } from "../src/theme/ThemeProvider";
import { deriveAccentTokens } from "../src/theme/accent";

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

it("T01-T08, T10-T12: supports dual-theme editing, sync toggle, active theme init, and synced/independent accent", () => {
  const lightInit = createDefaultEcosystemIcon("layers", "turquoise");
  const darkInit = createDefaultEcosystemIcon("radio", "blue");
  let latestIcons: IdentityThemeIcons = { light: lightInit, dark: darkInit };
  let latestAccent: IdentityAccentConfig = { mode: "synced", color: lightInit.background };

  function Wrapper() {
    const [icons, setIcons] = useState<IdentityThemeIcons>({ light: lightInit, dark: darkInit });
    const [sync, setSync] = useState(false);
    const [accent, setAccent] = useState<IdentityAccentConfig>({
      mode: "synced",
      color: lightInit.background,
    });
    return (
      <ThemeProvider defaultTheme="dark">
        <IdentityDesigner
          value={icons.dark}
          onChange={() => undefined}
          themeIcons={icons}
          onThemeIconsChange={(next) => {
            latestIcons = next;
            setIcons(next);
          }}
          syncThemes={sync}
          onSyncThemesChange={setSync}
          accentConfig={accent}
          onAccentConfigChange={(next) => {
            latestAccent = next;
            setAccent(next);
          }}
          appName="Pulse"
          onUpload={async () => ({ id: "test" })}
        />
      </ThemeProvider>
    );
  }

  render(<Wrapper />);

  // T05: Opens on active app theme (dark)
  const darkTab = screen.getByRole("button", { name: "Тёмная тема" });
  expect(darkTab.getAttribute("aria-pressed")).toBe("true");

  // T02/T04: Independent edit of dark theme preserves light theme
  fireEvent.click(screen.getByRole("button", { name: /Янтарная/i }));
  expect(latestIcons.dark.background).toBe("#FBBF24");
  expect(latestIcons.light.background).toBe(lightInit.background);

  // T08: Synced accent follows icon primary color
  expect(latestAccent).toEqual({ mode: "synced", color: "#FBBF24" });
  expect(screen.getByText("Основная кнопка")).toBeTruthy();
  expect(screen.getByText("Активный элемент")).toBeTruthy();

  // T12: Switching to light theme preserves dark edits
  fireEvent.click(screen.getByRole("button", { name: "Светлая тема" }));
  expect(latestIcons.dark.background).toBe("#FBBF24");

  // T07: Independent accent mode
  fireEvent.click(screen.getByRole("switch", { name: "Использовать основной цвет иконки" }));
  expect(latestAccent.mode).toBe("independent");
  fireEvent.click(screen.getByRole("button", { name: "Акцент Индиго" }));
  expect(latestAccent).toEqual({ mode: "independent", color: "#6366F1" });

  // T03: Enabling theme sync applies current theme icon to both themes
  fireEvent.click(screen.getByRole("switch", { name: "Единая иконка для обеих тем" }));
  expect(latestIcons.light.symbol).toBe(latestIcons.dark.symbol);
  expect(latestIcons.light.background).toBe(latestIcons.dark.background);

  // T10: Contrast tokens are valid in both themes
  const lightTokens = deriveAccentTokens("#D97706", "light");
  const darkTokens = deriveAccentTokens("#D97706", "dark");
  expect(lightTokens.onAccent).toMatch(/^#[0-9A-F]{6}$/);
  expect(darkTokens.onAccent).toMatch(/^#[0-9A-F]{6}$/);
});

it("T14: ThemeProvider respects app-managed theme-color via setDocumentThemeColor and manageThemeColor=false", () => {
  const meta = document.createElement("meta");
  meta.setAttribute("name", "theme-color");
  meta.setAttribute("content", "#FFFFFF");
  document.head.appendChild(meta);

  try {
    setDocumentThemeColor("#0F172A", "foundation");
    render(
      <ThemeProvider defaultTheme="dark">
        <div>App</div>
      </ThemeProvider>,
    );
    expect(meta.getAttribute("content")).toBe("#0F172A");
    expect(meta.getAttribute("data-managed-by")).toBe("foundation");

    // manageThemeColor={false} also leaves existing meta untouched
    meta.removeAttribute("data-managed-by");
    meta.setAttribute("content", "#123456");
    render(
      <ThemeProvider defaultTheme="light" manageThemeColor={false}>
        <div>App 2</div>
      </ThemeProvider>,
    );
    expect(meta.getAttribute("content")).toBe("#123456");
  } finally {
    meta.remove();
  }
});
