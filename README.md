# OrbitUI (`@lybkov/orbitui`)

Самостоятельная библиотека React + TypeScript компонентов и дизайн-система, выделенная из проекта **My**. Включает готовые токены, glassmorphism-материалы, светлую/тёмную/системную темы, систему акцентных цветов с WCAG-проверкой контраста, оболочку `AppShell`, реальный `ServiceSwitcher`, `GlobalSearch`, `AuthScreen`, Bento-сетки, графики ECharts, календари, таблицы, формы и диалоги.

Подключающее приложение **не** должно самостоятельно настраивать Tailwind CSS — готовый CSS поставляется в `@lybkov/orbitui/styles.css`.

## Установка

Через GitHub с фиксацией версии (тег или commit SHA):

```bash
npm install github:lybkov/OrbitUI#v0.11.3
```

Или из локального tarball (`npm pack`):

```bash
npm install ./lybkov-orbitui-0.1.0.tgz
```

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
error precedes warning, unknown remains neutral and never counts as success. Popover is nonmodal on desktop,
BottomSheet on mobile; dismissing it never resolves a problem. SystemStatusPopover is also public.

DiagnosticsPage is a ready composition, optionally without heading inside SettingsPage. DiagnosticRecord includes id,
name, optional icon, status (healthy/warning/error/unknown), message, code, scalar details, checked_at, last_success,
response_ms, first_occurrence, last_occurrence, occurrences, bounded history, checking and onCheck. Components
DiagnosticSummary, DiagnosticItem, DiagnosticDetails, DiagnosticHistory and StatusIndicator are public.
Actions onCheckAll/onExport/onCopy and their effects belong to the host app; checking disables repeated actions.
DiagnosticLabels and locale localize the interface. Hosts must redact secrets before passing diagnostics.

Wizard accepts open/onOpenChange/title, steps {id,title,content,hidden,validate}, async onComplete, dirty and labels.
Hidden steps are skipped; visible step content stays mounted on back/next. Validation returns boolean or an error
string (sync/async); final confirmation awaits onComplete. Errors stay in the wizard, duplicate submission is blocked,
and dirty cancellation asks before discarding. WizardStep and OptionCard are independently reusable public components.
No networking, deployment, authorization or other application-specific business logic belongs in these components.
All components inherit OrbitProvider themes, density, accent, glass and motion preferences and use public library primitives.
