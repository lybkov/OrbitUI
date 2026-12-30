import { test, expect } from "@playwright/test";
test("resource layouts, status, wizard and diagnostics", async ({page})=>{
  await page.goto('/?collectionsDemo=1');
  await expect(page.getByText('Не развёртывался')).toBeVisible();
  for (const [label, mode] of [['Светлая','light'],['Тёмная','dark']]) {
    await page.getByRole('button',{name:label,exact:true}).click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page).toHaveScreenshot(`resources-${mode}.png`,{fullPage:true,animations:'disabled'});
  }
  await page.getByRole('button',{name:'Список',exact:true}).click();
  await expect(page.getByText('Не развёртывался')).toBeVisible();
  const mobile = page.viewportSize()!.width < 768;
  const trigger = mobile
    ? page.getByRole('navigation', { name: 'Мобильная навигация' }).getByRole('button', { name: 'Ещё' })
    : page.getByRole('complementary', { name: 'Основная навигация' }).getByRole('button', { name: /Профиль:/ });
  const before=await trigger.boundingBox();
  await trigger.click();
  await expect(page.getByText('Проблемы: 1', { exact: true })).toBeVisible();
  if ((await page.viewportSize())!.width >= 768) expect(await trigger.boundingBox()).toEqual(before);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Open wizard'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button',{name:'Далее',exact:true}).click();
  await expect(page.getByText('Review resource')).toBeVisible();
  await page.getByRole('button',{name:(await page.viewportSize())!.width < 768 ? 'Закрыть' : 'Отмена',exact:true}).click();
  await trigger.click();
  await page.getByRole('button',{name:'Открыть диагностику'}).click();
  await expect(page.getByRole('heading',{name:'Диагностика',exact:true})).toBeVisible();
  if ((await page.viewportSize())!.width < 768) await page.getByRole('button', {name:/Authorization/}).click();
  const technical = page.getByText('Технические подробности', { exact: true });
  await technical.click();
  await expect(page.getByText(/validation_unavailable/)).toBeVisible();
  await expect(technical.locator('..')).toHaveAttribute('open', '');
  await technical.press('Enter');
  await expect(technical.locator('..')).not.toHaveAttribute('open', '');
  await expect(page.getByText(/validation_unavailable/)).toBeHidden();
  await technical.blur();
  await page.mouse.move(0, 0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page).toHaveScreenshot('diagnostics.png',{fullPage:true,animations:'disabled'});
});
