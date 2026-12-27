import {render,screen,fireEvent,cleanup} from "@testing-library/react";
import {it,expect,afterEach,vi} from "vitest";
import {ServiceStatus,ThemeProvider} from "../src";
import { installOverlayGeometry } from "./overlayGeometry";
installOverlayGeometry();
afterEach(cleanup);
it.each(["unknown","paused","stale"] as const)("never calls %s healthy with healthy cached checks",async state=>{
 render(<ThemeProvider><ServiceStatus state={state} problems={[{id:"db",name:"DB",status:"healthy",message:"OK"}]} onDiagnostics={()=>{}}/></ThemeProvider>);
 expect(screen.queryByText("Всё работает")).toBeNull();
 fireEvent.click(screen.getByRole("button",{name:"Состояние системы: 0"}));
 expect(await screen.findByText(state==="stale"?"Диагностические данные устарели":"Нет актуальных данных")).toBeInTheDocument();
 expect(screen.queryByText("Все системы работают")).toBeNull();
 expect(await screen.findByRole("button",{name:"Открыть диагностику"})).toBeVisible();
});

it.each([false,true])("keeps long diagnostic action within its container, mobile=%s",async mobile=>{
 const original=window.matchMedia;
 window.matchMedia=vi.fn().mockImplementation(()=>({matches:mobile,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
 try {
 const label='Открыть подробную диагностику всех компонентов системы и инфраструктуры';
 render(<ThemeProvider><ServiceStatus state="healthy" problems={[{id:'db',name:'Database',status:'healthy',message:'OK'}]} labels={{title:'Состояние системы',diagnostics:label,normal:'Всё работает',problems:'Проблем'}} onDiagnostics={()=>{}}/></ThemeProvider>);
 fireEvent.click(screen.getByRole('button',{name:'Состояние системы: 0'}));
 const action=await screen.findByRole('button',{name:label});
 expect(action.className).toContain('orb:whitespace-normal');
 const panel=screen.getByRole('region',{name:'Состояние системы'});
 expect(panel.className).toContain('orb:w-full');
 expect(panel.className).toContain('orb:min-w-0');
 }finally{window.matchMedia=original;}
});
