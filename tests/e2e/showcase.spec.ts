import { expect, test } from "@playwright/test";

test.describe("OrbitUI Showcase Browser Audit", () => {
  test("renders all sections without console/page errors or horizontal overflow", async ({
    page,
    isMobile,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("services/menu")) {
        errors.push(msg.text());
      }
    });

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
              id: "auth",
              name: "Auth",
              url: "https://auth.lybkov.ru",
              icon: "shield",
              icon_svg: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
            },
          ],
        }),
      });
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "OrbitUI Showcase" })).toBeVisible();

    // Check design tokens & materials match My
    const tokens = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const card = document.querySelector(".orb-card");
      const cardStyle = card ? getComputedStyle(card) : null;
      return {
        bg: style.getPropertyValue("--bg").trim(),
        accent: style.getPropertyValue("--accent").trim(),
        cardRadius: cardStyle?.borderRadius,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expect(tokens.bg).toBe("#e8ebf0");
    expect(tokens.accent).toBe("#1677ff");
    expect(tokens.cardRadius).toBe("12px");
    expect(tokens.overflow).toBe(false);

    // Test ServiceSwitcher
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "Ещё" }).click();
      await page.getByRole("button", { name: /сервисы/i }).first().click();
    } else {
      await page.getByRole("button", { name: /сервисы/i }).first().click();
    }
    await expect(page.getByTitle("My.")).toBeVisible();
    await expect(page.getByTitle("Auth")).toBeVisible();
    if (isMobile) {
      await page.getByRole("dialog", { name: "Сервисы" }).getByRole("button", { name: "Закрыть" }).click();
      await page.getByRole("dialog", { name: "Меню и профиль" }).getByRole("button", { name: "Закрыть" }).click();
    } else {
      await page.keyboard.press("Escape");
    }

    // Navigate to Components & check all tabs
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "UI" }).click();
    } else {
      await page.locator('aside[aria-label="Основная навигация"]').getByRole("button", { name: "Компоненты" }).click();
    }
    await expect(page.getByRole("heading", { name: "Каталог компонентов" })).toBeVisible();

    for (const tabName of ["Формы и выбор", "Данные и списки", "Специализированные", "Диалоги и состояния"]) {
      await page.getByRole("tab", { name: tabName }).click();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    }

    // Navigate to Loading section & verify FluidLoader / PageSkeleton / InlineQuickEntry + capture screenshots
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "Загрузка" }).click();
    } else {
      await page.locator('aside[aria-label="Основная навигация"]').getByRole("button", { name: "Загрузка" }).click();
    }
    await expect(page.getByRole("heading", { name: "Загрузка и скелетоны" })).toBeVisible();
    await expect(page.locator(".orbit-fluid-shape").first()).toBeVisible();

    if (!isMobile) {
      await page.screenshot({ path: "M1.2/screenshots/loading-light-desktop.png", fullPage: false });
    }

    const loadingOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(loadingOverflow).toBe(false);

    // Navigate to AuthScreen
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "Ещё" }).click();
      await page.getByRole("dialog", { name: "Меню и профиль" }).getByRole("button", { name: "Авторизация" }).click();
    } else {
      await page.locator('aside[aria-label="Основная навигация"]').getByRole("button", { name: "Авторизация" }).click();
    }
    await expect(page.getByRole("heading", { name: "AuthScreen" })).toBeVisible();

    // Navigate to Appearance & toggle dark theme
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "Ещё" }).click();
      await page.getByRole("dialog", { name: "Меню и профиль" }).getByRole("button", { name: "Оформление" }).click();
    } else {
      await page.locator('aside[aria-label="Основная навигация"]').getByRole("button", { name: "Оформление" }).click();
    }
    await expect(page.getByRole("heading", { name: "Оформление и темы" })).toBeVisible();
    await page.getByRole("button", { name: /Тёмная/i }).first().click();

    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(),
    );
    expect(darkBg).toBe("#191a1d");

    // Verify active Sidebar item highlighting in dark theme
    if (!isMobile) {
      const activeSidebarBtn = page.locator("aside[aria-label='Основная навигация'] button[aria-current='page']");
      await expect(activeSidebarBtn).toHaveCSS("background-color", "rgb(38, 59, 92)");
      await expect(activeSidebarBtn).toHaveCSS("color", "rgb(138, 182, 255)");
    }

    if (!isMobile) {
      await page.locator('aside[aria-label="Основная навигация"]').getByRole("button", { name: "Загрузка" }).click();
      await expect(page.getByRole("heading", { name: "Загрузка и скелетоны" })).toBeVisible();
      await page.screenshot({ path: "M1.2/screenshots/loading-dark-desktop.png", fullPage: false });
    }

    // Regression test: GlobalSearch in dark theme must have dark background and light text
    if (isMobile) {
      await page.getByRole("navigation", { name: "Мобильная навигация" }).getByRole("button", { name: "Ещё" }).click();
    }
    await page.getByRole("button", { name: /Поиск/i }).first().click();
    const searchInput = page.getByPlaceholder(/Найти|Поиск/i);
    await expect(searchInput).toBeVisible();

    const searchStyles = await page.evaluate(() => {
      const dlg = document.querySelector("[role='dialog']");
      const input = document.querySelector("[role='dialog'] input");
      if (!dlg || !input) return null;
      const dlgCs = getComputedStyle(dlg);
      const inputCs = getComputedStyle(input);
      return {
        bg: dlgCs.backgroundColor,
        bgImage: dlgCs.backgroundImage,
        color: inputCs.color,
      };
    });
    expect(searchStyles).not.toBeNull();
    // Ensure background is dark (not white/light) and text is light
    if (searchStyles?.bg && searchStyles.bg !== "rgba(0, 0, 0, 0)") {
      const nums = searchStyles.bg.match(/\d+/g)?.map(Number) ?? [];
      expect(nums[0]).toBeLessThan(70);
      expect(nums[1]).toBeLessThan(70);
      expect(nums[2]).toBeLessThan(70);
    }
    const textNums = searchStyles?.color.match(/\d+/g)?.map(Number) ?? [];
    expect(textNums[0]).toBeGreaterThan(200);

    await searchInput.fill("BentoGrid");
    await expect(page.getByText("BentoGrid & MetricCard")).toBeVisible();

    expect(errors).toEqual([]);
  });
});
