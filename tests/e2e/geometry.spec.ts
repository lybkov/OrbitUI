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
const sidebar = mobile ? null : document.querySelector("aside[aria-label='Основная навигация']");
    const main = document.querySelector("main");
    const dock = mobile ? document.querySelector("nav[aria-label='Мобильная навигация']") : null;
    const h1 = main?.querySelector("h1, h2") ?? null;
    const header = h1?.closest("header") ?? null;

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
  isMobile: boolean,
  options?: { allowMissingDock?: boolean },
) {
  const required = isMobile
    ? options?.allowMissingDock
      ? (["header", "main", "heading"] as const)
      : (["header", "main", "dock", "heading"] as const)
    : (["header", "sidebar", "main", "heading"] as const);
  for (const key of required) {
    const b = before[key];
    const c = current[key];
    expect(b, `${label} before.${key} missing`).not.toBeNull();
    expect(c, `${label} current.${key} missing`).not.toBeNull();
    if (!b || !c) continue;
    expect(Math.abs(c.left - b.left), `${label} ${key}.left`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(c.top - b.top), `${label} ${key}.top`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(c.width - b.width), `${label} ${key}.width`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(c.height - b.height), `${label} ${key}.height`).toBeLessThanOrEqual(0.5);
  }
  expect(Math.abs(current.scrollY - before.scrollY), `${label} scrollY`).toBeLessThanOrEqual(1);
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

    // Establish the baseline after bringing each control into view.
    const popover = page.getByRole("button", { name: "Popover", exact: true });
    await popover.scrollIntoViewIfNeeded();
    const beforePopover = await captureShellGeometry(page, isMobile);

    // 1. Non-modal Popover: must not lock scroll or shift geometry
    await popover.click();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-orbit-scroll-locked"))).toBe(false);
    assertZeroShift("Popover open", beforePopover, await captureShellGeometry(page, isMobile), isMobile);
    await page.keyboard.press("Escape");
    await expect(popover).toBeFocused();
    assertZeroShift("Popover close", beforePopover, await captureShellGeometry(page, isMobile), isMobile);

    // 2. Non-modal DropdownMenu: must not lock scroll or shift geometry
    const dropdown = page.getByRole("button", { name: "DropdownMenu" });
    await dropdown.scrollIntoViewIfNeeded();
    await expect(dropdown).toBeInViewport({ ratio: 1 });
    const bounds = (await dropdown.boundingBox())!;
    const beforeDropdown = await captureShellGeometry(page, isMobile);
    await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await expect(page.getByRole("menu", { name: "DropdownMenu" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-orbit-scroll-locked"))).toBe(false);
    assertZeroShift("DropdownMenu open", beforeDropdown, await captureShellGeometry(page, isMobile), isMobile);
    await page.keyboard.press("Escape");
    assertZeroShift("DropdownMenu close", beforeDropdown, await captureShellGeometry(page, isMobile), isMobile);

    // 3. ServiceSwitcher: must not shift geometry
    if (!isMobile) {
      const switcher = page.getByRole("button", { name: /сервисы/i }).first();
      await switcher.scrollIntoViewIfNeeded();
      const beforeSwitcher = await captureShellGeometry(page, isMobile);
      await switcher.click();
      assertZeroShift("ServiceSwitcher open", beforeSwitcher, await captureShellGeometry(page, isMobile), isMobile);
      await page.keyboard.press("Escape");
      assertZeroShift("ServiceSwitcher close", beforeSwitcher, await captureShellGeometry(page, isMobile), isMobile);
    }

    // 4. Modal + nested Select, Popover (body + footer), 3-level Modal, and ConfirmDialog
    const openModal = page.getByRole("button", { name: "Modal", exact: true });
    await openModal.scrollIntoViewIfNeeded();
    const before = await captureShellGeometry(page, isMobile);
    await openModal.click();
    const modal = page.getByRole("dialog", { name: "Модальное окно" });
    await expect(modal).toBeVisible();
    assertZeroShift("Modal open", before, await captureShellGeometry(page, isMobile), isMobile);

    // Nested Select inside Modal: Escape closes Select only; choosing option keeps Modal open
    const nestedSelect = modal.getByRole("combobox");
    await nestedSelect.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    assertZeroShift("Nested Select open", before, await captureShellGeometry(page, isMobile), isMobile);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
    await expect(modal).toBeVisible();
    assertZeroShift("Nested Select Escape", before, await captureShellGeometry(page, isMobile), isMobile);

    await nestedSelect.click();
    await page.getByRole("option", { name: "Строгий режим" }).click();
    await expect(nestedSelect).toContainText("Строгий режим");
    await expect(modal).toBeVisible();
    assertZeroShift("Nested Select chosen", before, await captureShellGeometry(page, isMobile), isMobile);

    // Nested Popover inside Modal body & footer
    await modal.getByRole("button", { name: "Вложенный Popover" }).click();
    await expect(page.getByText("Контент Popover внутри Modal")).toBeVisible();
    assertZeroShift("Nested Popover open", before, await captureShellGeometry(page, isMobile), isMobile);
    await page.keyboard.press("Escape");
    await expect(page.getByText("Контент Popover внутри Modal")).toHaveCount(0);
    await expect(modal).toBeVisible();

    await modal.getByRole("button", { name: "Footer Popover" }).click();
    await expect(page.getByText("Popover из footer Modal")).toBeVisible();
    assertZeroShift("Footer Popover open", before, await captureShellGeometry(page, isMobile), isMobile);
    await page.keyboard.press("Escape");
    await expect(page.getByText("Popover из footer Modal")).toHaveCount(0);

    // 3-level nested Modal + Select in level 2
    await modal.getByRole("button", { name: "Открыть уровень 2" }).click();
    const modal2 = page.getByRole("dialog", { name: "Модальное окно уровень 2" });
    await expect(modal2).toBeVisible();
    assertZeroShift("Modal level 2 open", before, await captureShellGeometry(page, isMobile), isMobile);
    await modal2.getByRole("button", { name: "Открыть уровень 3" }).click();
    const modal3 = page.getByRole("dialog", { name: "Модальное окно уровень 3" });
    await expect(modal3).toBeVisible();
    assertZeroShift("Modal level 3 open", before, await captureShellGeometry(page, isMobile), isMobile);
    await page.waitForFunction(() => Boolean(document.activeElement?.closest("[data-layer-depth='3']")));
    await page.keyboard.press("Escape");
    await expect(modal3).toHaveCount(0);
    await expect(modal2).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal2).toHaveCount(0);
    await expect(modal).toBeVisible();

    await page.getByRole("button", { name: "Вложенный ConfirmDialog" }).click();
    await expect(page.getByRole("dialog", { name: "Подтвердить действие?" })).toBeVisible();
    assertZeroShift("Nested ConfirmDialog open", before, await captureShellGeometry(page, isMobile), isMobile);

    // Close nested ConfirmDialog -> Modal still open and scroll still locked
    await page.getByRole("button", { name: "Отмена" }).click();
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-orbit-scroll-locked"))).toBe("true");
    assertZeroShift("Nested ConfirmDialog close", before, await captureShellGeometry(page, isMobile), isMobile);

    // Close Modal -> scroll unlocked and scrollY preserved
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-orbit-scroll-locked"))).toBe(false);
    const afterModal = await captureShellGeometry(page, isMobile);
    assertZeroShift("Modal close", before, afterModal, isMobile);
    expect(Math.abs(afterModal.scrollY - before.scrollY)).toBeLessThanOrEqual(1);

    // 5. BottomSheet
    const openSheet = page.getByRole("button", { name: "BottomSheet" });
    await openSheet.scrollIntoViewIfNeeded();
    const beforeSheet = await captureShellGeometry(page, isMobile);
    await openSheet.click();
    await expect(page.getByRole("dialog", { name: "BottomSheet" })).toBeVisible();
    assertZeroShift("BottomSheet open", beforeSheet, await captureShellGeometry(page, isMobile), isMobile);
    await page.keyboard.press("Escape");
    assertZeroShift("BottomSheet close", beforeSheet, await captureShellGeometry(page, isMobile), isMobile);

    // 6. GlobalSearch in Dark theme
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.style.colorScheme = "dark";
    });
    const beforeDark = await captureShellGeometry(page, isMobile);
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "Ещё" }).click();
      await page.getByRole("dialog", { name: "Меню и профиль" }).getByRole("button", { name: "Поиск" }).click();
    } else {
      await page.getByRole("complementary", { name: "Основная навигация" }).getByRole("button", { name: /Поиск/ }).click();
    }
    await expect(page.getByPlaceholder(/Найти|Поиск/i)).toBeVisible();
    assertZeroShift("GlobalSearch dark open", beforeDark, await captureShellGeometry(page, isMobile), isMobile, {
      allowMissingDock: true,
    });
    if (isMobile) {
      await page.getByRole("button", { name: /Закрыть|Отмена/i }).last().click();
    } else {
      await page.keyboard.press("Escape");
    }
    await expect(page.getByPlaceholder(/Найти|Поиск/i)).toHaveCount(0);
    assertZeroShift("GlobalSearch dark close", beforeDark, await captureShellGeometry(page, isMobile), isMobile);

    // 7. Dynamic ScrollArea overflow & scrolling without geometry shift
    const vScroll = page.getByTestId("showcase-scroll-vertical");
    await vScroll.scrollIntoViewIfNeeded();
    const innerWidthBefore = await page.getByTestId("scroll-inner-item").evaluate((el) => el.getBoundingClientRect().width);
    await page.getByTestId("toggle-scroll-overflow").click();
    const innerWidthAfter = await page.getByTestId("scroll-inner-item").evaluate((el) => el.getBoundingClientRect().width);
    expect(Math.abs(innerWidthAfter - innerWidthBefore)).toBeLessThanOrEqual(0.5);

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
    assertZeroShift("ScrollArea scroll", beforeScrollArea, await captureShellGeometry(page, isMobile), isMobile);
  });
});
