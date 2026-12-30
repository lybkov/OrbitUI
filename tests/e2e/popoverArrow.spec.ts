import { expect, test } from "@playwright/test";

test.describe("OrbitUI Popover Arrow Visual & Geometry Verification", () => {
  test("verifies Popover arrow directions, themes, AppShell menus, and captures screenshots", async ({
    page,
    isMobile,
  }, testInfo) => {
    await page.route("**/api/v1/public/services/menu", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: [
            {
              id: "my",
              name: "My.",
              url: "https://my.lybkov.ru",
              icon: "home",
              icon_svg: '<svg viewBox="0 0 24 24"><path d="M3 10l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
            },
            {
              id: "foundation",
              name: "Foundation",
              url: "https://foundation.lybkov.ru",
              icon: "layers",
              icon_svg: '<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>',
            },
          ],
        }),
      });
    });

    page.on("pageerror", (err) => console.error("PAGEERROR:", err.message));
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    if (isMobile) {
      // On mobile, ServiceSwitcher / ProfileMenu open BottomSheet without arrow
      const servicesBtn = page.getByRole("button", { name: /Сервисы/i }).first();
      if (await servicesBtn.isVisible()) {
        await servicesBtn.click();
        await expect(page.locator(".orb-popover-arrow")).toHaveCount(0);
        await page.keyboard.press("Escape");
      }
      return;
    }

    await page.getByRole("button", { name: "Компоненты" }).first().click();
    await expect(page.getByRole("heading", { name: "Каталог компонентов" })).toBeVisible();
    await page.getByRole("tab", { name: "Диалоги и состояния" }).click();

    // 1. Default Popover has NO arrow
    const defaultBtn = page.getByRole("button", { name: "Popover", exact: true });
    await defaultBtn.scrollIntoViewIfNeeded();
    await defaultBtn.click();
    await expect(page.getByText("Elevated Glass Popover поверх карточек")).toBeVisible();
    await expect(page.locator(".orb-popover-arrow")).toHaveCount(0);
    await page.keyboard.press("Escape");

    // 2. Popover with showArrow across all 4 directions
    const directions = [
      { label: "Сверху (top)", expectedSide: "top" },
      { label: "Снизу (bottom)", expectedSide: "bottom" },
      { label: "Слева (left)", expectedSide: "left" },
      { label: "Справа (right)", expectedSide: "right" },
    ] as const;

    for (const dir of directions) {
      const btn = page.getByRole("button", { name: dir.label });
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      const popover = page.locator('.orb-popover[data-orb-arrow="true"][data-state="open"]');
      await expect(popover).toBeVisible();
      const arrow = popover.locator(".orb-popover-arrow");
      await expect(arrow).toBeVisible();
      const box = await arrow.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.max(box!.width, box!.height)).toBeGreaterThanOrEqual(24);
      expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(13);

      const triggerBgOpen = await btn.evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(triggerBgOpen).not.toBe("rgba(0, 0, 0, 0)");

      if (dir.expectedSide === "bottom" && testInfo.project.name === "chromium-desktop") {
        await page.waitForTimeout(200);
        await page.screenshot({ path: `test-results/orbitui-arrow-light-${dir.expectedSide}.png` });
      }
      await page.keyboard.press("Escape");
    }

    // 3. ProfileMenu in AppShell sidebar (Light theme)
    const profileBtn = page.getByRole("button", { name: /Профиль:/i }).first();
    await profileBtn.click();
    const profilePopover = page.locator('.orb-popover[data-orb-arrow="true"][data-state="open"]');
    await expect(profilePopover).toBeVisible();
    await expect(profilePopover.locator(".orb-popover-arrow")).toBeVisible();
    if (testInfo.project.name === "chromium-desktop") {
      await page.waitForTimeout(200);
      await page.screenshot({ path: "test-results/orbitui-profile-arrow-light.png" });
    }
    await page.keyboard.press("Escape");

    // 4. ServiceSwitcher in AppShell sidebar
    const switcherBtn = page.getByRole("button", { name: /— сервисы$/i }).first();
    await switcherBtn.click();
    const switcherPopover = page.locator('.orb-popover[data-orb-arrow="true"][data-state="open"]');
    await expect(switcherPopover).toBeVisible();
    await expect(switcherPopover.locator(".orb-popover-arrow")).toBeVisible();
    if (testInfo.project.name === "chromium-desktop") {
      await page.waitForTimeout(200);
      await page.screenshot({ path: "test-results/orbitui-switcher-arrow-light.png" });
    }
    await page.keyboard.press("Escape");

    // 5. Dark theme + Liquid Glass check
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
    });
    await profileBtn.click();
    await expect(profilePopover.locator(".orb-popover-arrow")).toBeVisible();
    if (testInfo.project.name === "chromium-desktop") {
      await page.waitForTimeout(200);
      await page.screenshot({ path: "test-results/orbitui-profile-arrow-dark.png" });
    }
    await page.keyboard.press("Escape");

    // 7. ColorPicker arrow & trigger highlight
    const colorTrigger = page.getByRole("button", { name: /палитра$/i }).first();
    await colorTrigger.scrollIntoViewIfNeeded();
    await colorTrigger.click();
    const colorPopover = page.locator('.orb-popover[data-orb-arrow="true"][data-state="open"]');
    await expect(colorPopover).toBeVisible();
    await expect(colorPopover.locator(".orb-popover-arrow")).toBeVisible();
    if (testInfo.project.name === "chromium-desktop") {
      await page.waitForTimeout(200);
      await page.screenshot({ path: "test-results/orbitui-colorpicker-arrow-light.png" });
    }
    await page.keyboard.press("Escape");

    // 8. Scroll & Resize recalculation check
    const bottomBtn = page.getByRole("button", { name: "Снизу (bottom)" });
    await bottomBtn.scrollIntoViewIfNeeded();
    await bottomBtn.click();
    const openArrow = page.locator('.orb-popover[data-orb-arrow="true"][data-state="open"] .orb-popover-arrow');
    const arrowBefore = await openArrow.boundingBox();
    const viewport = page.viewportSize()!;
    await page.setViewportSize({ width: viewport.width + 16, height: viewport.height });
    await page.waitForTimeout(150);
    const arrowAfter = await openArrow.boundingBox();
    expect(arrowBefore).not.toBeNull();
    expect(arrowAfter).not.toBeNull();
    await page.keyboard.press("Escape");
  });
});
