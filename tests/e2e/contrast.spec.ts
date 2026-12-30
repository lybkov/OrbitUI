import { expect, test, type Locator } from "@playwright/test";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { ACCENT_PRESETS } from "../../src/theme/accent";

let script: string;
test.beforeAll(async () => {
  const bundle = await build({
    configFile: false, plugins: [react()], logLevel: "silent",
    build: { write: false, rollupOptions: { input: "tests/e2e/contrast.fixture.tsx",
      output: { inlineDynamicImports: true } } },
  });
  if (Array.isArray(bundle) || !("output" in bundle)) throw new Error("Missing browser bundle");
  const entry = bundle.output.find(file => file.type === "chunk" && file.isEntry);
  if (!entry || entry.type !== "chunk") throw new Error("Missing contrast fixture");
  script = entry.code;
});

test.beforeEach(async ({ page }) => {
  await page.route("**/contrast", route => route.fulfill({
    contentType: "text/html",
    body: '<!doctype html><link rel="stylesheet" href="/contrast.css"><div id="root"></div><script type="module" src="/contrast.js"></script>',
  }));
  await page.route("**/contrast.js", route => route.fulfill({ contentType: "text/javascript", body: script }));
  await page.route("**/contrast.css", route => route.fulfill({
    contentType: "text/css", path: "dist/styles.css",
  }));
  await page.goto("/contrast");
});

async function contrast(target: Locator, threshold = 4.5, indicator = false) {
  await expect(target).toBeVisible();
  const result = await target.evaluate((node, indicator) => {
    const rgba = (value: string) => value.match(/[\d.]+/g)!.map(Number);
    const blend = (front: number[], back: number[]) =>
      back.map((v, i) => v * (1 - (front[3] ?? 1)) + front[i]! * (front[3] ?? 1));
    const style = getComputedStyle(node);
    const layers: number[][] = [];
    let brightness = 1;
    for (let el: Element | null = node; el; el = el.parentElement) {
      const css = getComputedStyle(el);
      if (el !== node || !indicator) layers.unshift(rgba(css.backgroundColor));
      if (css.filter.startsWith("brightness(")) brightness *= Number(css.filter.slice(11, -1));
    }
    const bg = layers.reduce((base, layer) => blend(layer, base), [255, 255, 255]);
    const fg = blend(rgba(indicator ? style.backgroundColor : style.color), bg);
    const luminance = (channels: number[]) => channels.reduce((sum, channel, i) => {
      const c = Math.round(channel * brightness) / 255;
      return sum + [0.2126, 0.7152, 0.0722][i]! * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0);
    const a = luminance(fg), b = luminance(bg);
    return { fg, bg, brightness, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
  }, indicator);
  expect(result.ratio, JSON.stringify({ target: String(target), ...result })).toBeGreaterThanOrEqual(threshold);
}

test("computed colors of controls and interactive states", async ({ page }) => {
  test.setTimeout(360000);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const colors = ["#FB2411", "#9B03FA", "#FFFFFF", "#000000", "#777777", "#4338CA",
    "#166534", "#991B1B", "#1E293B", "#818CF8", "#C4B5FD", "#FACC15", "#86EFAC", "#FF6600",
    ...ACCENT_PRESETS.map(p => p.hex)];
  for (const theme of ["Light", "Dark"]) {
    await button(theme).click();
    for (const hex of colors) {
      await page.getByLabel("HEX").fill(hex);
      await expect(page.locator("html")).toHaveAttribute("data-accent", hex);
      await page.waitForTimeout(210);
      for (const name of ["primary", "secondary", "outline", "ghost", "danger", "destructive", "quick"]) {
        const target = button(name);
        await contrast(target);
        await contrast(target.locator("svg"), 3);
        await target.hover();
        await page.waitForTimeout(160);
        await contrast(target);
        await contrast(target.locator("svg"), 3);
        await page.mouse.down();
        await contrast(target);
        await page.mouse.move(0, 0);
        await page.mouse.up();
        await target.focus();
        await contrast(target);
      }
      await contrast(page.getByText("Summary", { exact: true }));
      const status = page.locator('[role=status][aria-label^="Состояние сервиса"]').first();
      await contrast(status.locator('span[aria-hidden=true] > span').last(), 3, true);
      await contrast(status.locator(':scope > span').last(), 3, true);
      await contrast(page.getByRole("progressbar").locator("div"), 3, true);
      for (const name of ["Icon", "Inactive"]) {
        const icon = button(name);
        await contrast(icon.locator("svg"), 3);
        await icon.hover();
        await page.waitForTimeout(160);
        await contrast(icon.locator("svg"), 3);
        await page.mouse.down();
        await contrast(icon.locator("svg"), 3);
        await page.mouse.move(0, 0);
        await page.mouse.up();
        await icon.focus();
        await contrast(icon.locator("svg"), 3);
      }
      await contrast(page.locator(".checkbox-control svg"), 3);
      await contrast(page.getByRole("switch").locator("span span"), 3, true);
      await contrast(page.getByRole("tab"));
      await contrast(button("Segment"));
      await contrast(page.getByText("Badge", { exact: true }));
      await contrast(page.locator('[aria-current="page"]:visible').first());
      await contrast(page.locator('[aria-current="date"]'));
      await contrast(page.locator('[aria-hidden="true"] span.tabular-nums'));
      await contrast(page.locator('[aria-hidden="true"] span.tabular-nums + span'));
      await contrast(button("Save"));
    }
    await expect(button("Disabled icon")).toBeDisabled();
    await expect(button("Disabled")).toBeDisabled();
    await expect(button("Loading")).toBeDisabled();
    await expect(button("Loading")).toHaveAttribute("aria-busy", "true");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-accent", colors.at(-1)!);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme.toLowerCase());
  }
});

test("calendar, links, menus and dialog use the active theme", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  for (const theme of ["Light", "Dark"]) {
    await button(theme).click();
    await page.getByLabel("HEX").fill("#FFFFFF");
    for (const name of ["Metric", "Bento", "Link"]) {
      const link = page.getByRole("link", { name });
      await link.hover();
      await page.waitForTimeout(250);
      await contrast(link);
    }
    await contrast(page.getByText(".", { exact: true }), 3);
    await contrast(button("Selected"));
    await page.keyboard.press("Tab");
    await button("Selected").focus();
    await expect(button("Selected")).toBeFocused();
    await expect.poll(() => button("Selected").evaluate(element => element.matches(":focus-visible"))).toBe(true);
    await expect(button("Selected")).toHaveCSS("outline-color", await page.locator("html").evaluate(el => {
      const probe = document.createElement("span");
      probe.style.color = "var(--accent-ink)";
      el.appendChild(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }));
    await button("Menu").click();
    await contrast(page.getByText("Action", { exact: true }));
    await page.keyboard.press("Escape");
    await page.getByRole("combobox").click();
    await contrast(page.getByRole("option", { name: "Option" }));
    await page.keyboard.press("Escape");
    await button("Выберите дату").click();
    await contrast(page.locator('button[class*="border-[var(--accent-ink)]"]:visible').first());
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^Период:/ }).click();
    await contrast(button("Всё время"));
    await page.keyboard.press("Escape");
    await button("Dialog").click();
    await contrast(button("Confirm action"));
    await page.keyboard.press("Escape");
  }
});

test("opening a tooltip preserves Button and IconButton hover styling", async ({ page, isMobile }) => {
  test.skip(isMobile, "Pointer hover requires a desktop pointer.");
  for (const [name, description] of [["Tooltip button", "Button description"], ["Tooltip icon", "Icon description"]]) {
    const button = page.getByRole("button", { name, exact: true });
    await page.mouse.move(2, 20);
    await page.mouse.move(3, 20);
    await page.waitForTimeout(350);
    await button.hover();
    await expect(button).toHaveAttribute("data-state", "closed");
    const styleOnHover = await button.evaluate(async element => {
      await Promise.all(element.getAnimations().map(animation => animation.finished));
      const style = getComputedStyle(element);
      return { background: style.backgroundColor, radius: style.borderRadius, color: style.color };
    });
    await expect(button).toHaveAttribute("data-state", "delayed-open");
    await expect(page.getByRole("tooltip", { name: description })).toBeVisible();
    await expect(button).toHaveCSS("background-color", styleOnHover.background);
    await expect(button).toHaveCSS("border-radius", styleOnHover.radius);
    await expect(button).toHaveCSS("color", styleOnHover.color);
  }
});
