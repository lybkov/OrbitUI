import { test, expect } from "@playwright/test";
test("settings list, direct section, appearance and global search", async ({
  page,
}) => {
  await page.goto("/?settingsDemo=1");
  await expect(
    page.getByRole("navigation", { name: "Разделы настроек" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Оформление/ }).click();
  await expect(
    page.getByRole("heading", { name: "Оформление", exact: true, level: 1 }),
  ).toBeVisible();
  for (const name of ["Тёмная", "Светлая", "Системная"]) {
    await page.getByRole("combobox", { name: "Тема оформления" }).click();
    await page.getByRole("option", { name: new RegExp(name) }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if(name !== "Системная") await expect(page).toHaveScreenshot(`settings-${name === "Тёмная" ? "dark" : "light"}.png`, {fullPage:true,animations:"disabled"});
  }
  await page.screenshot({
    path: `test-results/settings-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Назад к настройкам", exact: true })
    .click();
  await expect(page.getByLabel('Поиск настроек')).toHaveCount(0);
  await expect(page.getByRole('link',{name:/Безопасность/})).toBeVisible();
  await page.goto("/?settingsDemo=1&section=general");
  await expect(page.getByLabel("Часовой пояс", { exact: true })).toHaveValue(
    "UTC",
  );
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByRole("dialog")).toBeVisible();
});
