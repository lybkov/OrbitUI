import { useState } from "react";
import { OrbitProvider, AppShell, PageContainer, PageHeading, ResourceCollection, ResourceCard, ResourceListItem,
  ViewModeSwitcher, ResourceSummary, OperationProgress, VersionComparison, DiagnosticsPage, Wizard, OptionCard, Button, useTheme } from "../src";
import { Folder, Settings } from "lucide-react";
function Demo() {
  const [view, setView] = useState<"grid" | "list">("grid"), [wizard, setWizard] = useState(false), [diagnostics, setDiagnostics] = useState(false);
  const theme = useTheme();
  const items = [{ id: "resource", name: "Resource with a very long localized name to verify responsive truncation" }];
  const diagnosticItems = [{ id: "auth", name: "Authorization", status: "error" as const, message: "Permission verification unavailable", code: "validation_unavailable", occurrences: 12, history: [{at:"2026-12-12T12:00:00Z", status:"error" as const, message:"Unavailable"}] }, {id:"db",name:"Database",status:"healthy" as const,message:"Available"}];
  return <AppShell appName="Resources" showServiceSwitcher={false} serviceStatus={{state:"error", problems:diagnosticItems,onDiagnostics:()=>setDiagnostics(true)}} navigation={[{id:"resources",label:"Resources",to:"/",icon:Folder},{id:"settings",label:"Settings",to:"/settings",icon:Settings}]}>
    <PageContainer><PageHeading title="Resources" /><Button onClick={()=>theme.setTheme("light")}>Светлая</Button><Button onClick={()=>theme.setTheme("dark")}>Тёмная</Button>
      <ViewModeSwitcher value={view} onChange={setView} /><ResourceSummary items={[{id:"all",label:"All",value:1,onSelect:()=>{},active:true}]} />
      <ResourceCollection items={items} itemKey={item=>item.id} view={view} renderItem={(item, mode)=> {const Component= mode === "grid" ? ResourceCard : ResourceListItem;return <Component name={item.name} subtitle="Additional information" state="unknown" description="Not deployed" versions={<VersionComparison available="b72e1a3" />} operation={<OperationProgress title="Operation" stage="Preparation" status="running" />} />;}} />
      <Button onClick={()=>setWizard(true)}>Open wizard</Button><Wizard open={wizard} onOpenChange={setWizard} title="Add resource" steps={[{id:"method",title:"Method",content:<OptionCard title="Connect resource" onSelect={()=>{}} />},{id:"confirm",title:"Confirm",content:"Review resource"}]} onComplete={()=>{}} />
      {diagnostics && <DiagnosticsPage items={diagnosticItems} onCheckAll={()=>{}} onExport={()=>{}} />}
    </PageContainer>
  </AppShell>;
}
export default function CollectionsDemo(){return <OrbitProvider><Demo /></OrbitProvider>}
