import { test, expect } from "@playwright/test";
test("infrastructure reference themes, real data gaps and stable updates", async ({
  page,
}) => {
  await page.goto("/?infrastructureDemo=1");
  const card = page.getByRole("article", { name: "my", exact: true });
  await expect(card).toBeVisible();
  await expect(card.getByText("3,5%", { exact: true })).toBeVisible();
  const geometry = () => card.evaluate(n => { const r=n.getBoundingClientRect();return {width:r.width,height:r.height,x:r.x+scrollX,y:r.y+scrollY}; });
  const before = await geometry();
  const graph = card.getByRole("img", { name: "История загрузки CPU" });
  await graph.evaluate((node) => {
    (window as any).__graph = node;
  });
  await page
    .getByRole("button", { name: "Обновить показатели", exact: true })
    .click();
  await expect(card.getByText("96,5%", { exact: true })).toBeVisible();
  expect(await graph.evaluate((node) => (window as any).__graph === node)).toBe(
    true,
  );
  const after = await geometry();
  expect({ width: after.width, x: after.x, y: after.y }).toEqual({ width: before.width, x: before.x, y: before.y });
  expect(await card.evaluate(n => {const r=n.getBoundingClientRect();return [...n.querySelectorAll("button")].every(b=>b.getBoundingClientRect().bottom<=r.bottom);})).toBe(true);
  await card.getByRole("button", { name: "Подробнее", exact: true }).click();
  await expect(page.getByText("details", { exact: true })).toBeVisible();
  for (const [label, mode] of [
    ["Светлая", "light"],
    ["Тёмная", "dark"],
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await expect(page).toHaveScreenshot(`infrastructure-${mode}.png`, {
      fullPage: true,
      animations: "disabled",
    });
  }
  await expect(
    page
      .getByRole("article", { name: "Stopped", exact: true })
      .getByRole("img"),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("article", { name: "No history", exact: true })
      .getByRole("img"),
  ).toHaveCount(0);
});
