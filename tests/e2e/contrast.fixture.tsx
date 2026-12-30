import { createRoot } from "react-dom/client";
import { Check } from "lucide-react";
import {
  ActionMenu, AppLoader, AppShell, Badge, BentoCard, Button, CalendarView, Checkbox, ConfirmDialog,
  DatePicker, DateRangePicker, DateTile, IconButton, MetricCard, OrbitProvider, SegmentedControl,
  ProgressBar, ResourceSummary, SafeMarkdown, ServiceStatus, OptionCard, Select, Switch, Tabs, TabsList, TabsTrigger, Tooltip, UnsavedChangesBar, useTheme,
} from "../../src";
import { useState } from "react";

const noop = () => {};

function Controls() {
  const { setAccentColor, setThemeMode } = useTheme();
  const [dialog, setDialog] = useState(false);
  return <AppShell appName="Orbit" activePath="/" navigation={[{ id: "home", label: "Home", to: "/", icon: Check }]}>
    <input aria-label="HEX" onChange={event => setAccentColor(event.target.value)} />
    <button onClick={() => setThemeMode("dark")}>Dark</button>
    <button onClick={() => setThemeMode("light")}>Light</button>
    {(["primary", "secondary", "outline", "ghost", "danger", "destructive", "quick"] as const).map(variant =>
      <Button key={variant} variant={variant}><Check />{variant}</Button>)}
    <Button loading>Loading</Button><Button disabled>Disabled</Button>
    <IconButton aria-label="Inactive"><Check /></IconButton>
    <IconButton disabled aria-label="Disabled icon"><Check /></IconButton>
    <IconButton active aria-label="Icon"><Check /></IconButton>
    <Tooltip content="Button description"><Button variant="secondary">Tooltip button</Button></Tooltip>
    <Tooltip content="Icon description"><IconButton active aria-label="Tooltip icon"><Check /></IconButton></Tooltip>
    <Checkbox checked aria-label="Check" /><Switch checked onCheckedChange={noop} aria-label="Switch" />
    <ProgressBar percent={50} />
    <ServiceStatus state="syncing" pendingCount={1} />
    <ResourceSummary items={[{ id: "summary", label: "Summary", value: 1, active: true, tone: "danger", onSelect: noop }]} />
    <OptionCard title="Selected" selected onSelect={noop} />
    <SafeMarkdown content="[Link](https://example.org)" />
    <AppLoader appName="Loading app" fullscreen={false} />
    <Badge tone="accent">Badge</Badge>
    <SegmentedControl options={[{ id: "segment", label: "Segment" }]} value="segment" onChange={noop} />
    <Tabs defaultValue="tab"><TabsList variant="underline"><TabsTrigger variant="underline" value="tab">Tab</TabsTrigger></TabsList></Tabs>
    <ActionMenu trigger={<Button>Menu</Button>} actions={[{ id: "a", label: "Action", active: true, icon: Check }]} />
    <Select value="a" options={[{ value: "a", label: "Option" }]} />
    <DateTile date="2026-01-01" isToday />
    <DatePicker value={null} onChange={noop} />
    <DateRangePicker value={{ kind: "all" }} timeZone="UTC" onChange={noop} />
    <CalendarView month="2026-01" selectedDate="2026-01-01" todayDate="2026-01-02" events={[]}
      timeZone="UTC" onMonthChange={noop} onSelectDate={noop} />
    <BentoCard title="Bento" href="#bento">Content</BentoCard>
    <MetricCard title="Metric" value="1" href="#metric" />
    <Button onClick={() => setDialog(true)}>Dialog</Button>
    <ConfirmDialog open={dialog} onOpenChange={setDialog} title="Confirm" description="Test" confirmLabel="Confirm action" onConfirm={noop} />
    <UnsavedChangesBar open onSave={noop} saveLabel="Save" />
  </AppShell>;
}

createRoot(document.getElementById("root")!).render(<OrbitProvider><Controls /></OrbitProvider>);
