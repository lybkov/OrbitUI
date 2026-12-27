# OrbitUI (`@lybkov/orbitui`)

Самостоятельная библиотека React + TypeScript компонентов и дизайн-система, выделенная из проекта **My**. Включает готовые токены, glassmorphism-материалы, светлую/тёмную/системную темы, систему акцентных цветов с WCAG-проверкой контраста, оболочку `AppShell`, реальный `ServiceSwitcher`, `GlobalSearch`, `AuthScreen`, Bento-сетки, графики ECharts, календари, таблицы, формы и диалоги.

Подключающее приложение **не** должно самостоятельно настраивать Tailwind CSS — готовый CSS поставляется в `@lybkov/orbitui/styles.css`.

## Установка

Через GitHub с фиксацией версии (тег или commit SHA):

```bash
npm install github:lybkov/OrbitUI#v1.0.0
```

Или из локального tarball (`npm pack`):

```bash
npm install ./lybkov-orbitui-1.0.0.tgz
```

## Документация 1.0.0

- [PUBLIC_API.md](./PUBLIC_API.md) — стабильный публичный API (`@lybkov/orbitui`, `./styles.css`, `./debug`) и [`public-api.snapshot.json`](./public-api.snapshot.json)
- [VERSIONING.md](./VERSIONING.md) — политика Semantic Versioning (`1.x.x`) и правила депрекации
- [MIGRATION_1.0.md](./MIGRATION_1.0.md) — руководство по переходу с `0.37.x` на `1.0.0`
- [COMPONENTS_AUDIT.md](./COMPONENTS_AUDIT.md) — результаты аудита всех категорий компонентов

## Быстрый старт

```tsx
import {
  OrbitProvider,
  AppShell,
  BentoGrid,
  MetricCard,
} from "@lybkov/orbitui";
import "@lybkov/orbitui/styles.css";
import { Home } from "lucide-react";

const navigation = [
  { id: "home", label: "Главная", to: "/", icon: Home },
];

export default function App() {
  return (
    <OrbitProvider>
      <AppShell
        appName="Application"
        pageTitle="Главная"
        navigation={navigation}
      >
        <BentoGrid>
          <MetricCard span={3} title="Показатель" value={128} />
        </BentoGrid>
      </AppShell>
    </OrbitProvider>
  );
}
```

## Скрипты разработки

- `npm run dev` — запуск интерактивного **OrbitUI Showcase** (`http://localhost:5174`)
- `npm run build` — сборка библиотеки (`dist/index.js`, `dist/styles.css`, `dist/*.d.ts`)
- `npm run build:showcase` — сборка статического Showcase в `dist-showcase/`
- `npm run typecheck` — проверка типов TypeScript
- `npm run test:ci` — запуск тестов Vitest
- `npm run test:e2e` — запуск браузерных тестов Playwright

## Документация

- [ORBITUI.md](./ORBITUI.md) — краткий самодостаточный справочник для разработчиков и AI-агентов (API, правила, каталог компонентов).
- [CHANGELOG.md](./CHANGELOG.md) — история изменений.
- [REPORT.md](./REPORT.md) — отчёт по этапу M1.

## Central settings (0.9.0)

Use SettingsRegistry and SettingsPage for grouped settings navigation with deep links and GlobalSearch. Standard sections and capability rules are defined by the library; use AppearanceSettings, GeneralSettings, SessionSettings, AuthSettings, NotificationSettings and SystemStatusSettings for supported content. See ORBITUI.md for the complete public contract.

## Infrastructure resources (0.10.0)

Use the public `InfrastructureCard` for infrastructure resources and `SettingsPage` for settings. Apps supply data and handlers; OrbitUI owns presentation. Settings search uses GlobalSearch only. Custom settings groups use the third `SettingsRegistry` constructor argument. `InfrastructureCard` accepts explicit CPU units, byte resource usage, real history with null gaps, states, warnings and actions. `Sparkline` adds bar/domain/responsive support; `formatBytes`, `formatPercent`, `formatUptime` and `formatDateTime` share explicit input contracts. See [the complete API and examples](ORBITUI.md#infrastructure-and-settings-standard-0100).


## Resource collections, system diagnostics and wizards (0.11)

Required standards: SettingsPage for settings (including Diagnostics), GlobalSearch for application-wide search,
ServiceStatus for system state, ResourceCollection/ResourceCard/ResourceListItem for resources,
ViewModeSwitcher for grid/list selection, ResourceSummary for quick filters, OperationProgress for operations,
VersionComparison for versions, Wizard/WizardStep/OptionCard for multistep actions, Checkbox for boolean settings,
and ActionMenu for context actions. InfrastructureCard and bar Sparkline remain supported for monitoring.
No duplicate local search, persistent noncritical global banners, invented metrics, dead actions or application-local visual substitutes.
Specialized selectors may search their options. Object errors stay in objects, validation errors near fields;
critical access failures block protected operations. Use centralized technical formatting.

ResourceCard retains all legacy props and adds description/status/metadata/operation/versions/warnings/children slots.
ResourceListItem accepts the same ResourceCardProps; presentation is library-owned. ResourceCollection<T> accepts items,
itemKey, renderItem(item, view), view (grid/list), loading/error/onRetry and filtered/emptyTitle/noResultsTitle.
ViewModeSwitcher is controlled via value/onChange; labels are configurable. Applications persist view, selection,
sorting and filters without remounting. ResourceSummary accepts {id,label,value,tone,active,onSelect} items.
OperationProgress accepts title, stage, status (waiting/running/completed/error/cancelled), percent (nullable),
duration, detail and labels. It never invents progress. VersionComparison accepts installed/available strings,
updateAvailable and labels; it never infers updates. Unknown versions stay unknown.

ServiceStatus extends its existing API with problems: DiagnosticRecord[], onDiagnostics and localized labels.
AppShell forwards the same contract, placing it before GlobalSearch. Problems deduplicate by stable component id;
error precedes warning, unknown remains neutral and never counts as success, and disabled is excluded from active problems. Popover is nonmodal on desktop,
BottomSheet on mobile; dismissing it never resolves a problem. SystemStatusPopover is also public.

DiagnosticsPage is a ready composition, optionally without heading inside SettingsPage. DiagnosticRecord includes id,
name, optional icon, status (healthy/warning/error/unknown/disabled), message, code, scalar details, checked_at, last_success,
response_ms, first_occurrence, last_occurrence, occurrences, bounded history, checking and onCheck. Components
DiagnosticSummary, DiagnosticItem, DiagnosticDetails, DiagnosticHistory and StatusIndicator are public.
Actions onCheckAll/onExport/onCopy and their effects belong to the host app; checking disables repeated actions.
DiagnosticLabels and locale localize the interface. Hosts must redact secrets before passing diagnostics.

Wizard renders through AdaptiveDialog (Modal/BottomSheet). It accepts open/onOpenChange/title, steps {id,title,content,hidden,validate,choice}, async onComplete, dirty and labels.
Hidden steps are skipped; visible step content stays mounted on back/next. Validation returns boolean or an error
string (sync/async); final confirmation awaits onComplete. Errors stay in the wizard, duplicate submission is blocked,
and dirty cancellation asks before discarding. WizardStep and OptionCard are independently reusable public components.
No networking, deployment, authorization or other application-specific business logic belongs in these components.
All components inherit OrbitProvider themes, density, accent, glass and motion preferences and use public library primitives.


## Liquid Glass Select and Diagnostics Workspace (0.12)

### Selection standard

Use `Select variant="compact"` for filters/sorting, `variant="inline"` for settings rows, and
`variant="field"` for forms/wizards. Field is the default and fills its container; compact/inline
fit their content, constrained to available width. `width="content" | "full"` explicitly controls
width without CSS overrides. All modes use the same token-based Liquid Glass overlay, soft neutral
border, `chevron-down`, checked `check`, neutral hover and visible keyboard focus. Selection uses
`--accent-soft`/`--accent-ink`; ordinary triggers have no persistent accent border. Mobile targets
are at least 44 px; desktop heights inherit button/input density tokens. Long values truncate in the
trigger and wrap in options. Menus use Radix collision detection, available viewport height and internal
scrolling, portal into the current overlay layer, and inherit glass/motion/accessibility preferences.
Do not replace them with native selects, application CSS or a different UI library.

```tsx
<Select variant="compact" aria-label="Filter" value={filter} onValueChange={setFilter}
  options={[{ value: "all", label: "All" },
    { value: "pending", label: "Pending", description: "Requires review", icon: <Clock />, group: "State" }]} />
<SettingRow title="Density" control={<Select variant="inline" value={density}
  onValueChange={setDensity} options={densityOptions} />} />
<Select variant="field" label="Target" value={target} options={targets} onValueChange={setTarget} />
```

`SelectOption` retains value/label/disabled and adds optional description/icon/group. Contiguous options
with the same group receive one accessible group label; hosts order their options. `loading` disables
selection and uses InlineLoader; `error` supplies an accessible alert linked to the trigger. Keep an
aria-label or visible label. Existing options, `<option>` children, empty string values, defaultValue,
controlled value, onValueChange, legacy onChange({target:{value,name}}), required/name/ref remain supported.
Arrow keys, typeahead, Enter/Space, Escape and focus return are Radix Select behavior. No business data
or persistence is owned by Select.

`MultiSelect` keeps its controlled value:string[]/onChange API, filtering and removable chips; it accepts
variant (default field), loading, and expanded SelectOption metadata. It shares input/overlay tokens,
accent selection, focus and mobile targets. Multiple selection and action menus retain distinct semantics.
`ThemeSelector variant="inline"` uses Select; preview cards remain available through the compatible default
`variant="preview"`. AppearanceSettings uses inline ThemeSelector and density Select. Applications must use
these settings controls rather than application-local alternatives. Theme synchronization remains owned
by ThemeProvider and the host adapter.

### Diagnostics Workspace

`DiagnosticsPage` owns one workspace, without a nested PageContainer: a PageHeading, five status counters,
a compact component list and a details panel. Desktop columns use approximately 32/68 of available space,
with a minimum usable list width. Below 768 px details open in the existing BottomSheet. It contains no
subsystem names, network client or application routes. Hosts provide `DiagnosticRecord[]` and callbacks.

```tsx
<SettingsPage registry={registry} activeId={activeId} href={href} onNavigate={navigate}
  sectionLayout={s => s.id === "diagnostics" ? {contentWidth:"full", heading:"content"} : {}}
  renderSection={() => <DiagnosticsPage items={records} onBack={backToSettings}
    selectedId={selectedId} onSelectionChange={setSelectedId}
    checking={checking} onCheckAll={checkAll} onExport={exportJson} onCopy={copyRecord} />} />
```

SettingsPage `sectionLayout(section)` is a public per-section override for contentWidth full/reading and
heading standard/content. SettingsSectionDefinition also accepts these fields for custom sections.
Default settings keep reading width (880 px); do not change global page geometry to widen diagnostics.
When content owns the heading it must supply PageHeading with back/action controls. PageHeading accepts
onBack/backLabel and existing actions. PageContainer already supports full/reading; no global width change
is needed. Export is an icon button with title and accessible label. Checks belong to host callbacks;
checking disables duplicate global and individual check actions, while initial loading uses a skeleton
only when no records exist. Background updates retain the mounted workspace.

Selection supports controlled selectedId/onSelectionChange or internal selection with initialSelectedId.
On first data choose the highest severity (error > warning > unknown > healthy), then first stable source
order. Keep selection across updates; missing/filtered selections fall back to the most severe visible
component. Changing an external selectedId to a component outside the active filter reveals it. Selecting
a counter toggles its status filter; zero counters are interactive. Empty sources/filters show EmptyState.
Mobile selection opens BottomSheet; background updates preserve it, the filter and scroll. Closing details
does not clear selection. SystemStatusPopover/ServiceStatus onDiagnostics(componentId?) allows addressable
navigation; a general diagnostics action passes no ID. Permission/state data remains the host's source.

`DiagnosticItem` with onSelect is a compact button (icon/name/status/selected). Without onSelect its legacy
standalone call renders DiagnosticDetails, preserving check/copy/data. `DiagnosticDetails` is a panel with
name/icon/status/message, checked_at/last_success/response_ms/occurrences/first_occurrence/last_occurrence,
optional code and safe scalar details, bounded scrollable history, onCheck and copy. Missing values are
shown as em dashes, never invented zeros; empty technical/history blocks are omitted. DiagnosticHistory
uses localized timestamps and semantic status dots. Hosts bound history and redact secrets before passing
records or exporting JSON. Components never infer a recovery or suppress a problem.

`DiagnosticSummary` supports filter/onSelect(status|null) and semantic tones; DiagnosticLabels supports
optional states for singular status text, empty text, and existing localized labels plus locale.
`ResourceSummary` is informational without per-item onSelect (ordinary text, not disabled buttons), and
interactive with onSelect/active (aria-pressed buttons). No item is disabled because its value is zero.
Both modes retain {id,label,value,tone,active,onSelect}. Existing callbacks and public exports remain supported.

Required acceptance: light/dark/system, accent, all densities, glass off, motion off, long/disabled/error/loading
options, keyboard/focus, viewport collision, Modal/BottomSheet nesting and no background geometry changes;
workspace filtering, deep selection, missing data, copy/export, check blocking and refresh stability.
Use `?workspaceDemo=1` in the showcase for controlled examples; its data is synthetic, never production health.

## M1.5.1 mandatory application shell and dialog standard
- **ServiceSwitcher is mandatory** in every working application's AppShell, integrated into the Sidebar logo; it cannot be disabled. OrbitUI does not perform direct network requests or hardcode service URLs: Foundation provides `serviceSwitcherItems`, `serviceSwitcherLoading`, `serviceSwitcherError`, `onRefreshServices`, and `currentServiceUrl` from Deploy (`name`, `url`, `icon`, `icon_svg`). Desktop: popover; mobile: BottomSheet. `AppShell showServiceSwitcher` (since 0.13.0) and `serviceSwitcherUrl` / `apiUrl` (since 0.31.0) are deprecated and **ignored**. A service missing from the menu is fixed in Deploy settings, never with a local catalog.
- **Adaptive windows**: use `AdaptiveDialog` (Modal at ≥768 px, BottomSheet below; breakpoint = `useIsMobileViewport`, no User-Agent sniffing) for ordinary dialogs/forms and `Wizard` for multistep flows. Keep form state in the host (controlled fields): the presentation switches on resize/rotation and Wizard keeps its step. Structure: header / internally scrolling content / footer with actions; BottomSheet is bottom-anchored, honors safe-area and the visual viewport (keyboard), blocks background scroll/interaction and overlays the bottom navigation. `footerLayout="row"` puts compact mobile actions in one row.
- **Scenario choice**: `ChoiceList`/`ChoiceItem` (`options: {id,title,description?,icon?,disabled?}[]`, `onSelect(id)`) — compact interactive rows with icon, title, description and chevron. Selecting opens the scenario immediately and never confirms or creates anything. In `Wizard` mark such a step `choice: true` (no primary button, no progress, not counted) and advance with `useWizardNavigation().next()`. `OptionCard` stays for compatibility but is not the scenario-choice standard. Progress `n/m` is shown only when more than one counted step exists.
- **Select/MultiSelect**: the selected option's icon is shown in the closed Select in all variants (no reserved space without an icon); on mobile closed controls and options/rows are at least 44 px, desktop density is unchanged.

## R14.5 shell identity and local releases

AppShell displays `appName` beside `appLogo` at the top of the expanded Sidebar (and on mobile), and displays only `appLogo` (with tooltip) when Sidebar is collapsed. AuthScreen preserves `appName` beside logo in every status. Pass identity from the host application. Navigation group labels are hidden by default; set showNavigationGroupLabels to show the existing groups and separators. Registry ordering remains the host's responsibility.

GitHub Actions CI is removed. Run local typecheck, lint, affected Vitest tests, library and showcase builds, public export and consumer checks, and Gitleaks before publishing. Browser checks are excluded for R14.5. After pushing a verified version tag, npm run release:github preserves the former GitHub Release operation.


### App Identity Designer (0.24.0)

`IdentityDesigner` accepts `value: IconComposition`, `onChange`, `onUpload`, `disabled` and optional
`previewUrl`. It is controlled: edits only update the draft supplied by the host. The host implements
safe upload handling, persistent configuration, save/cancel/reset and resource generation.
`onUpload` returns `{id, preview?}`; preview must reference a validated inert image.
`IdentityIconPreview` supports normal and maskable rendering. Library symbols come from the public
`APP_IDENTITY_ICONS` catalog. Light/dark variants are separate IconComposition values.
No external image-generation service or Foundation-specific API is used by these components.

## R18.1 — universal overlays and system workspaces (0.25.0)

| Surface | Shared mechanism |
| --- | --- |
| Popover, ProfileMenu/UserProfile, ServiceSwitcher, SystemStatusPopover, DatePicker, MultiSelect | Existing Radix Popover / overlayLayer |
| Dropdown, Context Menu, nested menus | Radix menu stack, shared geometry/materials and portal layer |
| Select, Tooltip, ActionMenu | Existing Radix positioning, shared geometry/materials/layer |
| Modal, BottomSheet, Global Search | Shared dialog layer calculation and visual tokens; own centered/bottom/search positioning |

Anchored geometry: 6px offset, 12px viewport collision padding, automatic flip/shift/scroll/resize,
no arrow. Liquid Glass uses --overlay-radius=16px, --overlay-duration=180ms, --overlay-bg/fallback/border/shadow/blur/saturation.
Animations originate at the real data-side/transform origin; reduced motion and opaque fallback remain available.
Popover/Select/Dropdown/Tooltip close when their anchor is removed/hidden. Nested layers retain focus/Escape priority.
ContextMenu/ContextMenuTrigger/Content/Item/Sub/SubTrigger/SubContent use the same material at the invocation point;
DropdownMenuSub/SubTrigger/SubContent add standard nested menus. Context Menu2.4.4 deliberately shares the
existing Radix menu2.2.4/dismissable-layer1.2.4 stack; lock files are part of the release.

ProfileMenu now contains only one clickable avatar/name/role block, a separator and logout.
Use userName/roleLabel/avatarUrl, safe HTTPS profileUrl (opens _blank with noopener noreferrer), onLogout,
and optionally legacy onEditProfile callback. UserProfile composes this component; Sidebar click opens it.
Theme controls belong to Appearance settings. editProfileLabel remains accepted for source compatibility,
but no separate edit action is rendered. Foundation supplies refreshed Auth data and safe account navigation.

DiagnosticsPage offers five compact interactive state cards (click again to clear), component-local search,
independently scrollable list, persistent selection and sequential mobile details/back. Pass summary and check/export
handlers, locale/timeZone and heading=false when AppShell owns the title. DiagnosticRecord.fields accepts
DiagnosticDisplayField[] (key/label/value/children) prepared by Foundation/provider-owned descriptors;
raw details/code remain collapsible. Empty timing/error fields are omitted. History uses the same locale/time zone.
No API/auth/storage logic was added to OrbitUI. Sensitive data must be removed by the supplying Foundation layer.

AppShell selects one most-specific endpoint per navigation surface; group expansion is separate from route selection.
Use navigationPath for the menu scope while activePath remains the real route (for system tools in Settings).
PageHeading renders its title consistently inside the workspace (global AppShell header was removed in 0.29.0), retaining descriptions/actions/back.
SettingsSectionLink variant="card" provides a compact standard system-tool link; existing row mode is unchanged.
Visual acceptance remains with the application owner; no manual browser checks are part of this release.

### Diagnostics content slots (0.25.1)

DiagnosticsPage.navigation is placed after the five state cards. hideComponents replaces only the component list/search with children, retaining toolbar/summary; exporting disables only export. onFilterChange reports card selection. This supports dependency tabs without host-side workspace copies.
