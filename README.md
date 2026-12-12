# OrbitUI (`@lybkov/orbitui`)

Самостоятельная библиотека React + TypeScript компонентов и дизайн-система, выделенная из проекта **My**. Включает готовые токены, glassmorphism-материалы, светлую/тёмную/системную темы, систему акцентных цветов с WCAG-проверкой контраста, оболочку `AppShell`, реальный `ServiceSwitcher`, `GlobalSearch`, `AuthScreen`, Bento-сетки, графики ECharts, календари, таблицы, формы и диалоги.

Подключающее приложение **не** должно самостоятельно настраивать Tailwind CSS — готовый CSS поставляется в `@lybkov/orbitui/styles.css`.

## Установка

Через GitHub с фиксацией версии (тег или commit SHA):

```bash
npm install github:lybkov/OrbitUI#v0.7.2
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
