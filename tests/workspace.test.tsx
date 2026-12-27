import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrbitProvider, DiagnosticsPage, DiagnosticDetails, ResourceSummary, Select, SettingsPage, SettingsRegistry, ThemeSelector, type DiagnosticRecord } from "../src";
const records: DiagnosticRecord[] = [{id:"a",name:"Alpha",status:"healthy",message:"Available"},{id:"b",name:"Beta",status:"error",message:"Unavailable",code:"safe_code",history:[{at:"2026-12-13T04:00:00Z",status:"error",message:"Failed"}]}];
describe("Diagnostics Workspace",()=>{
 it("selects most severe then retains selection on background changes",()=>{
  const {rerender}=render(<OrbitProvider><DiagnosticsPage items={records}/></OrbitProvider>);
  expect(screen.getByRole("button",{name:/Beta/})).toHaveAttribute("aria-pressed","true");
  fireEvent.click(screen.getByRole("button",{name:/Alpha/}));
  rerender(<OrbitProvider><DiagnosticsPage items={records.map(i=>({...i,status:"warning"}))}/></OrbitProvider>);
  expect(screen.getByRole("button",{name:/Alpha/})).toHaveAttribute("aria-pressed","true");
 });
 it("toggles filters including zero values and handles disappearing records",()=>{
  const {rerender}=render(<OrbitProvider><DiagnosticsPage items={records}/></OrbitProvider>);
  fireEvent.click(screen.getByRole("button",{name:/0.*Неизвестно/}));
  expect(screen.getAllByText("Нет компонентов").length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole("button",{name:/0.*Неизвестно/}));
  expect(screen.getByRole("button",{name:/Beta/})).toBeVisible();
  rerender(<OrbitProvider><DiagnosticsPage items={[records[0]!]}/></OrbitProvider>);
  expect(screen.getByRole("button",{name:/Alpha/})).toHaveAttribute("aria-pressed","true");
 });
 it("honors deep selection and displays safe metadata without invented zeros",()=>{
  render(<OrbitProvider><DiagnosticsPage items={records} initialSelectedId="a"/></OrbitProvider>);
  const panel=screen.getByRole("region",{name:"Alpha"});
  expect(within(panel).queryByText("Технические подробности")).toBeNull();
  expect(within(panel).queryByText("0")).toBeNull();
  expect(within(panel).queryByRole("term")).toBeNull();
  expect(panel.querySelector("dl")?.children).toHaveLength(0);
 });
 it("keeps info summary semantic and interactive zero counters enabled",()=>{
  render(<ResourceSummary items={[{id:"info",label:"Info",value:2},{id:"zero",label:"Zero",value:0,onSelect:vi.fn()}]}/>);
  expect(screen.queryByRole("button",{name:/Info/})).toBeNull();
  expect(screen.getByRole("button",{name:/Zero/})).toBeEnabled();
 });
 it("places actions in heading and blocks repeated checks",()=>{
  render(<OrbitProvider><DiagnosticsPage items={records} checking onCheckAll={vi.fn()} onExport={vi.fn()}/></OrbitProvider>);
  const header=screen.getByRole("heading",{name:"Диагностика"}).closest("header")!;
  expect(within(header).getByRole("button",{name:"Проверить все"})).toBeDisabled();
  expect(within(header).getByRole("button",{name:"Экспорт диагностики"})).toBeEnabled();
 });
 it("renders bounded history with semantic indicators and copy/check",()=>{
  const copy=vi.fn(),check=vi.fn();
  render(<OrbitProvider><DiagnosticDetails item={{...records[1]!,onCheck:check}} onCopy={copy}/></OrbitProvider>);
  fireEvent.click(screen.getByRole("button",{name:"Копировать"}));fireEvent.click(screen.getByRole("button",{name:"Повторить проверку"}));
  expect(copy).toHaveBeenCalledOnce();expect(check).toHaveBeenCalledOnce();fireEvent.click(screen.getByText("Технические подробности"));expect(screen.getByText("Технический код: safe_code")).toBeVisible();expect(screen.getByText("Failed")).toBeVisible();
 });
 it("lets only selected settings sections use full width and own heading",()=>{
  render(<SettingsPage registry={new SettingsRegistry({diagnostics:true})} activeId="diagnostics" href={String} onNavigate={vi.fn()} sectionLayout={()=>({contentWidth:"full",heading:"content"})} renderSection={()=> <span>Workspace</span>}/>);
  expect(screen.queryByRole("heading")).toBeNull();expect(screen.getByText("Workspace")).toBeVisible();
 });
});
describe("Select compatible contract",()=>{
 it("keeps field as default and supports legacy option children and onChange",()=>{
  render(<OrbitProvider><Select aria-label="Legacy" defaultValue="a"><option value="a">Alpha</option></Select></OrbitProvider>);
  expect(screen.getByRole("combobox")).toHaveAttribute("data-select-variant","field");expect(screen.getByText("Alpha")).toBeVisible();
 });
 it("represents loading and validation without losing accessible names",()=>{
  render(<OrbitProvider><Select aria-label="Loading" loading/><Select aria-label="Invalid" error="Invalid value"/></OrbitProvider>);
  expect(screen.getByRole("combobox",{name:"Loading"})).toBeDisabled();expect(screen.getByRole("combobox",{name:"Invalid"})).toHaveAttribute("aria-invalid","true");
 });
 it("retains ThemeSelector preview API",()=>{
  render(<OrbitProvider><ThemeSelector/></OrbitProvider>);expect(screen.getByRole("button",{name:"Тёмная"})).toBeVisible();
 });
});
