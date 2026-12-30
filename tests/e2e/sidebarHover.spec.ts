import { expect, test, type Locator } from "@playwright/test";

const transparent = "rgba(0, 0, 0, 0)";
const hoverColors = {
  light: { input: "rgb(238, 240, 245)", accent: "rgb(214, 229, 255)" },
  dark: { input: "rgb(34, 36, 40)", accent: "rgb(38, 59, 92)" },
};

function trigger(button: Locator) {
  return button.locator("..");
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`sidebar tooltip backgrounds in ${theme} theme`, () => {
    test.skip(({ viewport }) => viewport?.width !== 1440, "Covers the full desktop sidebar in Chromium and WebKit.");
    test.use({ colorScheme: theme });

    test("keeps rounded navigation backgrounds through delayed and instant tooltip opens", async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.setItem("orbit_sidebar_collapsed", "true");
      });
      await page.goto("/");
      const sidebar = page.getByRole("complementary", { name: "Основная навигация" });
      const items = sidebar.locator("[data-orb-nav-btn]");
      const first = items.nth(1);
      const next = items.nth(2);
      const colors = hoverColors[theme];

      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(sidebar).toHaveCSS("width", "82px");
      await expect(items.first()).toHaveAttribute("aria-current", "page");
      await expect(first).toBeVisible();

      // A quick pass exits each trigger before the tooltip timer expires.
      for (const button of await items.all()) {
        await button.hover();
        await expect(trigger(button)).toHaveCSS("background-color", transparent);
      }

      // Wait out the skip-delay window before each independent hover.
      for (const button of await items.all()) {
        await page.mouse.move(2, 20);
        await page.mouse.move(3, 20);
        await page.waitForTimeout(350);
        await button.hover();
        await expect(trigger(button)).toHaveAttribute("data-state", "delayed-open");
        await expect(trigger(button)).toHaveAttribute("aria-describedby", /\S/);
        await expect(trigger(button)).toHaveCSS("background-color", transparent);
        await expect(button).toHaveCSS("border-radius", "16px");
        const selected = (await button.getAttribute("aria-current")) === "page";
        await expect(button).toHaveCSS("background-color", selected ? colors.accent : colors.input);
      }

      await page.mouse.move(2, 20);
      await page.mouse.move(3, 20);
      await page.waitForTimeout(350);
      await first.hover();
      await expect(trigger(first)).toHaveAttribute("data-state", "delayed-open");
      const firstBox = (await first.boundingBox())!;
      const nextBox = (await next.boundingBox())!;
      // Leave to the left, away from the tooltip's pointer transit area.
      await page.mouse.move(2, firstBox.y + firstBox.height / 2);
      await page.mouse.move(2, nextBox.y + nextBox.height / 2);
      await page.mouse.move(nextBox.x + nextBox.width / 2, nextBox.y + nextBox.height / 2);
      await expect(trigger(next)).toHaveAttribute("data-state", "instant-open");
      await expect(trigger(next)).toHaveCSS("background-color", transparent);
      await expect(next).toHaveCSS("background-color", colors.input);

      await page.mouse.move(2, 20);
      await page.keyboard.press("Tab");
      await first.focus();
      await expect(first).toBeFocused();
      await first.press("ArrowDown");
      await expect(next).toBeFocused();
      await expect(next).toHaveCSS("border-radius", "16px");
      await expect(trigger(next)).toHaveCSS("background-color", transparent);
      await next.press("Enter");
      await expect(next).toHaveAttribute("aria-current", "page");

      await sidebar.getByRole("button", { name: "Развернуть меню" }).click();
      await expect(sidebar).toHaveCSS("width", "256px");
      for (const button of await items.all()) {
        await button.hover();
        await expect(trigger(button)).not.toHaveAttribute("data-state", /open/);
        await expect(trigger(button)).toHaveCSS("border-radius", "14px");
        const selected = (await button.getAttribute("aria-current")) === "page";
        await expect(trigger(button)).toHaveCSS("background-color", selected ? colors.accent : colors.input);
        await expect(button).toHaveCSS("background-color", transparent);
      }
    });
  });
}
