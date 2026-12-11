import { expect, Page, test } from "@playwright/test";

interface ElementBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

async function captureShellGeometry(page: Page, isMobile: boolean) {
  return page.evaluate((mobile) => {
    const box = (el: Element | null): ElementBox | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    const header = mobile
      ? document.querySelector("header.orb\\:md\\:hidden")
      : document.querySelector("header.orb\\:hidden.orb\\:md\\:flex");
    const sidebar = mobile ? null : document.querySelector("aside[aria-label='Основная навигация']");
    const main = document.querySelector("main");
    const dock = mobile ? document.querySelector("nav[aria-label='Мобильная навигация']") : null;
    const h1 = main?.querySelector("h1, h2") ?? null;

    return {
      header: box(header),
      sidebar: box(sidebar),
      main: box(main),
      dock: box(dock),
      heading: box(h1),
      scrollY: window.scrollY,
    };
  }, isMobile);
}

function assertZeroShift(
  label: string,
  before: Awaited<ReturnType<typeof captureShellGeometry>>,
  current: Awaited<ReturnType<typeof captureShellGeometry>>,
) {
  const keys = ["header", "sidebar", "main", "dock", "heading"] as const;
  for (const key of keys) {
    const b = before[key];
    const c = current[key];
    if (!b || !c) continue;
    expect(Math.abs(c.left - b.left), `${label} ${key}.left`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(c.top - b.top), `${label} ${key}.top`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(c.width - b.width), `${label} ${key}.width`).toBeLessThanOrEqual(0.5);
  }
}

test.describe("OrbitUI Background Geometry Stability", () => {
  test("preserves 0px geometry delta across all overlays, nested dialogs, scroll, and themes", async ({
    page,
    isMobile,
  }) => {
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
          ],
        }),
      });
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "OrbitUI Showcase" })).toBeVisible();

    // Navigate to Components -> Overlays tab (page with vertical scroll)
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "UI" }).click();
    } else {
      await page.locator('aside[aria-label="Основная навигация"]').getByRole("button", { name: "Компоненты" }).click();
    }
    await page.getByRole("tab", { name: "Диалоги и состояния" }).click();
    await expect(page.getByRole("button", { name: "Modal", exact: true })).toBeVisible();

    // Scroll down slightly on page with vertical scroll
    await page.evaluate(() => window.scrollTo(0, 120));
    const before = await captureShellGeometry(page, isMobile);

    // 1. Non-modal Popover: must not lock scroll or shift geometry
    await page.getByRole("button", { name: "Popover" }).click();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-orbit-scroll-locked"))).toBe(false);
    assertZeroShift("Popover open", before, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    assertZeroShift("Popover close", before, await captureShellGeometry(page, isMobile));

    // 2. Non-modal DropdownMenu: must not lock scroll or shift geometry
    await page.getByRole("button", { name: "DropdownMenu" }).click();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-orbit-scroll-locked"))).toBe(false);
    assertZeroShift("DropdownMenu open", before, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    assertZeroShift("DropdownMenu close", before, await captureShellGeometry(page, isMobile));

    // 3. ServiceSwitcher: must not shift geometry
    await page.getByRole("button", { name: "Сервисы" }).first().click();
    assertZeroShift("ServiceSwitcher open", before, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    assertZeroShift("ServiceSwitcher close", before, await captureShellGeometry(page, isMobile));

    // 4. Modal + nested Select, Popover, and ConfirmDialog: must lock scroll, 0px shift, and restore scrollY on close
    await page.getByRole("button", { name: "Modal", exact: true }).click();
    const modal = page.getByRole("dialog", { name: "Модальное окно" });
    await expect(modal).toBeVisible();
    assertZeroShift("Modal open", before, await captureShellGeometry(page, isMobile));

    // Nested Select inside Modal: Escape closes Select only; choosing option keeps Modal open
    const nestedSelect = modal.getByRole("combobox");
    await nestedSelect.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    assertZeroShift("Nested Select open", before, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
    await expect(modal).toBeVisible();
    assertZeroShift("Nested Select Escape", before, await captureShellGeometry(page, isMobile));

    await nestedSelect.click();
    await page.getByRole("option", { name: "Строгий режим" }).click();
    await expect(nestedSelect).toContainText("Строгий режим");
    await expect(modal).toBeVisible();
    assertZeroShift("Nested Select chosen", before, await captureShellGeometry(page, isMobile));

    // Nested Popover inside Modal
    await modal.getByRole("button", { name: "Вложенный Popover" }).click();
    await expect(page.getByText("Контент Popover внутри Modal")).toBeVisible();
    assertZeroShift("Nested Popover open", before, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    await expect(page.getByText("Контент Popover внутри Modal")).toHaveCount(0);
    await expect(modal).toBeVisible();
    assertZeroShift("Nested Popover Escape", before, await captureShellGeometry(page, isMobile));

    await page.getByRole("button", { name: "Вложенный ConfirmDialog" }).click();
    await expect(page.getByRole("dialog", { name: "Подтвердить действие?" })).toBeVisible();
    assertZeroShift("Nested ConfirmDialog open", before, await captureShellGeometry(page, isMobile));

    // Close nested ConfirmDialog -> Modal still open and scroll still locked
    await page.getByRole("button", { name: "Отмена" }).click();
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-orbit-scroll-locked"))).toBe("true");
    assertZeroShift("Nested ConfirmDialog close", before, await captureShellGeometry(page, isMobile));

    // Close Modal -> scroll unlocked and scrollY preserved
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-orbit-scroll-locked"))).toBe(false);
    const afterModal = await captureShellGeometry(page, isMobile);
    assertZeroShift("Modal close", before, afterModal);
    expect(Math.abs(afterModal.scrollY - before.scrollY)).toBeLessThanOrEqual(1);

    // 5. BottomSheet
    await page.getByRole("button", { name: "BottomSheet" }).click();
    await expect(page.getByRole("dialog", { name: "BottomSheet" })).toBeVisible();
    assertZeroShift("BottomSheet open", before, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    assertZeroShift("BottomSheet close", before, await captureShellGeometry(page, isMobile));

    // 6. GlobalSearch in Dark theme
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.style.colorScheme = "dark";
    });
    const beforeDark = await captureShellGeometry(page, isMobile);
    await page.getByRole("button", { name: /Поиск/i }).first().click();
    await expect(page.getByPlaceholder(/Найти|Поиск/i)).toBeVisible();
    assertZeroShift("GlobalSearch dark open", beforeDark, await captureShellGeometry(page, isMobile));
    await page.keyboard.press("Escape");
    assertZeroShift("GlobalSearch dark close", beforeDark, await captureShellGeometry(page, isMobile));

    // 7. ScrollArea vertical and horizontal scrolling without geometry shift
    const vScroll = page.getByTestId("showcase-scroll-vertical");
    await vScroll.scrollIntoViewIfNeeded();
    const beforeScrollArea = await captureShellGeometry(page, isMobile);
    const vScrolled = await vScroll.evaluate((el) => {
      el.scrollTop = 60;
      return el.scrollTop;
    });
    expect(vScrolled).toBeGreaterThan(0);

    const hScroll = page.getByTestId("showcase-scroll-horizontal");
    const hScrolled = await hScroll.evaluate((el) => {
      el.scrollLeft = 80;
      return el.scrollLeft;
    });
    expect(hScrolled).toBeGreaterThan(0);
    assertZeroShift("ScrollArea scroll", beforeScrollArea, await captureShellGeometry(page, isMobile));
  });
});
