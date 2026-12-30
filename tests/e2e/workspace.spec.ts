import {test,expect} from "@playwright/test";
const shot=async(page:any,name:string)=>{await page.screenshot({path:`test-results/m15-${name}-${test.info().project.name}.png`,fullPage:true,animations:"disabled"})};
test.beforeEach(async({page})=>{await page.goto("/?workspaceDemo=1");await expect(page.getByRole("heading",{name:"Selection standard"})).toBeVisible()});
test("SEL modes, options, overlay boundaries, keyboard and compatibility",async({page})=>{
 const compact=page.getByRole("combobox",{name:"Compact selection"}),field=page.getByRole("combobox",{name:"Field selection"}),inline=page.getByRole("combobox",{name:"Inline selection"});
 expect((await compact.boundingBox())!.width).toBeLessThan((await field.boundingBox())!.width);expect((await inline.boundingBox())!.width).toBeLessThan((await field.boundingBox())!.width);
 if(page.viewportSize()!.width<768)expect((await compact.boundingBox())!.height).toBeGreaterThanOrEqual(44);
 await expect(page.getByRole("combobox",{name:"Invalid selection"})).toHaveAttribute("aria-invalid","true");await expect(page.getByRole("combobox",{name:"Loading selection"})).toBeDisabled();
 const before=await compact.boundingBox();await compact.click();const menu=page.getByRole("listbox");await expect(menu).toBeVisible();expect(await menu.locator("[data-radix-select-viewport]").evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);await expect(menu.getByText("Helpful description")).toBeVisible();await expect(menu.getByText("Available",{exact:true})).toBeVisible();await expect(menu.getByRole("option").first().locator("svg")).toHaveCount(2);
 const bounds=(await menu.boundingBox())!;expect(bounds.x).toBeGreaterThanOrEqual(0);expect(bounds.x+bounds.width).toBeLessThanOrEqual(page.viewportSize()!.width);expect(await page.locator("[data-select-variant=compact]").boundingBox()).toEqual(before);
 await expect(menu.getByRole("option",{name:"Unavailable option"})).toHaveAttribute("aria-disabled","true");await shot(page,"select-open");await page.keyboard.press("Escape");await expect(menu).toBeHidden();await expect(compact).toBeFocused();
 await compact.focus();await page.keyboard.press("ArrowDown");await expect(page.getByRole("option",{name:/First option/})).toBeFocused();await page.keyboard.press("ArrowDown");await expect(page.getByRole("option",{name:"Second option",exact:true})).toBeFocused();await page.keyboard.press("Enter");await expect(compact).toContainText("Second option");await shot(page,"select-closed");await compact.click();await page.getByRole("option",{name:/A very long localized/}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const opener of ["Open modal","Open sheet"]){await page.getByRole("button",{name:opener,exact:true}).click();const dialog=page.getByRole("dialog");const selection=dialog.getByRole("combobox",{name:"Overlay selection"});await selection.click();await expect(page.getByRole("listbox")).toBeVisible();await page.getByRole("option",{name:/First option/}).click();await expect(selection).toContainText("First option");await expect(dialog).toBeVisible();await page.keyboard.press("Escape");await expect(dialog).toBeHidden()}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("SEL multiple selection, themes, density, accent and glass",async({page})=>{
 const multi=page.getByRole("button",{name:"Multiple selection",exact:true});await multi.click();await page.getByPlaceholder("Фильтр...").fill("First");await page.getByRole("checkbox",{name:"First option",exact:true}).check();await expect(page.getByRole("button",{name:"Убрать First option",exact:true})).toBeVisible();await shot(page,"multiselect");await page.keyboard.press("Escape");
 for(const name of ["Light","Dark"]){await page.getByRole("button",{name,exact:true}).click();await page.getByRole("combobox",{name:"Compact selection"}).click();await shot(page,`select-${name.toLowerCase()}`);await page.keyboard.press("Escape")}
 await page.getByRole("button",{name:"Accent",exact:true}).click();await page.getByRole("button",{name:"Compact density"}).click();await expect(page.locator("html")).toHaveAttribute("data-density","compact");await page.getByRole("checkbox",{name:"Glass",exact:true}).uncheck();await page.getByRole("combobox",{name:"Compact selection"}).click();expect(await page.getByRole("listbox").evaluate(el=>getComputedStyle(el).backdropFilter)).toBe("none");await shot(page,"select-no-glass");
});
test("DIA workspace selection, filters, checks, export and refresh stability",async({page})=>{
 const workspace=page.locator("#diagnostic-workspace");await workspace.scrollIntoViewIfNeeded();const row=workspace.getByRole("button",{name:/^Component 1\b/});await expect(row).toHaveAttribute("aria-pressed","true");if(page.viewportSize()!.width>=768){
   await workspace.getByText("Технические подробности",{exact:true}).click();
   await expect(workspace.getByText(/connection_unavailable/)).toBeVisible();
 }
 if(page.viewportSize()!.width<768){await row.click();await expect(page.getByRole("dialog")).toBeVisible();await shot(page,"diagnostic-sheet");await page.keyboard.press("Escape")}else{expect((await workspace.getByRole("region",{name:"Component 1",exact:true}).boundingBox())!.width).toBeGreaterThan((await workspace.getByRole("group",{name:"Диагностика",exact:true}).boundingBox())!.width)}
 await shot(page,"diagnostics-error");await workspace.getByRole("button",{name:/^Component 2\b/}).click();if(page.viewportSize()!.width<768)await page.keyboard.press("Escape");await shot(page,"diagnostics-warning");await workspace.getByRole("button",{name:/^Component 4\b/}).click();if(page.viewportSize()!.width<768)await page.keyboard.press("Escape");await shot(page,"diagnostics-healthy");
 await workspace.getByRole("button",{name:/2?1.*Предупреждения/}).click();await expect(workspace.getByRole("button",{name:/^Component 2\b/})).toHaveCount(1);await expect(workspace.getByRole("button",{name:/^Component 1\b/})).toHaveCount(0);await workspace.getByRole("button",{name:"Background update"}).click();await expect(workspace.getByRole("button",{name:/1.*Предупреждения/})).toHaveAttribute("aria-pressed","true");await shot(page,"diagnostics-filter");await workspace.getByRole("button",{name:/1.*Предупреждения/}).click();
 const checkAll=workspace.getByRole("button",{name:"Проверить все",exact:true});await checkAll.click();await expect(checkAll).toBeDisabled();await expect(checkAll).toBeEnabled();
 const download=page.waitForEvent("download");await workspace.getByRole("button",{name:"Экспорт диагностики"}).click();expect((await download).suggestedFilename()).toBe("diagnostics.json");
 await workspace.getByRole("button",{name:/^Component 1\b/}).click();const panel=page.viewportSize()!.width<768?page.getByRole("dialog"):workspace.getByRole("region",{name:"Component 1",exact:true});await panel.getByRole("button",{name:"Копировать",exact:true}).click();if(page.viewportSize()!.width<768)await page.keyboard.press("Escape");await expect(workspace.getByText(/Copies: 1/)).toBeVisible();
 await workspace.getByRole("button",{name:"Remove selected"}).click();await expect(row).toHaveCount(0);await workspace.getByRole("button",{name:"Clear source"}).click();await expect(workspace.getByText("Нет компонентов").first()).toBeVisible();
});

test("DIA retains selection, filter, history scroll and mobile sheet during background updates",async({page})=>{
 const workspace=page.locator("#diagnostic-workspace");await workspace.scrollIntoViewIfNeeded();
 await workspace.getByRole("button",{name:/1.*Предупреждения/}).click();await workspace.getByRole("button",{name:/^Component 2\b/}).click();
 const mobile=page.viewportSize()!.width<768;const panel=mobile?page.getByRole("dialog"):workspace.getByRole("region",{name:"Component 2",exact:true});
 const history=panel.getByRole("list");await history.evaluate(el=>el.scrollTop=100);const scroll=await history.evaluate(el=>el.scrollTop);expect(scroll).toBeGreaterThan(0);
 await workspace.getByRole("button",{name:"Background update",includeHidden:true}).evaluate(el=>(el as HTMLButtonElement).click());
 await expect(panel.getByText("125",{exact:true})).toBeVisible();expect(await history.evaluate(el=>el.scrollTop)).toBe(scroll);
 if(mobile){await expect(panel).toBeVisible();await page.keyboard.press("Escape")}
 await expect(workspace.getByRole("button",{name:/^Component 2\b/})).toHaveAttribute("aria-pressed","true");await expect(workspace.getByRole("button",{name:/1.*Предупреждения/})).toHaveAttribute("aria-pressed","true");
 await page.getByRole("button",{name:/Состояние системы:/}).click();await page.getByRole("button",{name:"Component 1",exact:true}).click();
 if(mobile){await expect(page.getByRole("dialog",{name:"Диагностика",exact:true})).toBeVisible();await page.keyboard.press("Escape")}
 await expect(workspace.getByRole("button",{name:/^Component 1\b/})).toHaveAttribute("aria-pressed","true");
});
