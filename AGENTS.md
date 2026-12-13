# Правила разработки OrbitUI

- Обязательно использовать `rtk` для всех поддерживаемых команд (`rtk npm ...`, `rtk git ...`).
- Не добавлять зависимости от бизнес-логики, маршрутов и внутренних API проекта My.
- Не требовать от подключающих приложений настройки Tailwind CSS: все стили и утилиты должны собираться в `dist/styles.css`.
- Сохранять визуальное соответствие дизайну My (токены, материалы `.glass` / `.orb-card` / `.orb-dock`, размеры, анимации, адаптивность).
- Использовать Fluid Shape (`FluidLoader` / `InlineLoader` / `PageLoader` / `AppLoader`) как единый стандарт индикатора загрузки.
- Не оставлять заглушки и не ослаблять тесты ради прохождения.
- Перед сдачей проверять `npm run build`, `npm run typecheck`, `npm run test:ci`, `npm run build:showcase` и `npm run test:e2e`.

## Settings and infrastructure standard
- SettingsPage обязателен во всех приложениях. Отдельный поиск настроек запрещён; разделы и параметры индексируются только через GlobalSearch.
- Back-навигация и стандартные заголовки принадлежат библиотеке. Дополнительные группы/разделы регистрируются публичным SettingsRegistry; специфичные группы не входят в универсальный стандарт.
- Для инфраструктурных ресурсов обязателен InfrastructureCard. Запрещены локальные аналоги, копирование компонентов и CSS-переопределения. Приложения передают данные и обработчики; библиотека определяет представление.
- CPU units всегда задаются явно (ratio либо percent); bytes/seconds/ISO передаются без эвристик единиц. Неизвестные данные не превращать в нули; историю не генерировать.

## Collections and diagnostics standard

Required standards: SettingsPage for settings (including Diagnostics), GlobalSearch for application-wide search,
ServiceStatus for system state, ResourceCollection/ResourceCard/ResourceListItem for resources,
ViewModeSwitcher for grid/list selection, ResourceSummary for quick filters, OperationProgress for operations,
VersionComparison for versions, Wizard/WizardStep/OptionCard for multistep actions, Checkbox for boolean settings,
and ActionMenu for context actions. InfrastructureCard and bar Sparkline remain supported for monitoring.
No duplicate local search, persistent noncritical global banners, invented metrics, dead actions or application-local visual substitutes.
Specialized selectors may search their options. Object errors stay in objects, validation errors near fields;
critical access failures block protected operations. Use centralized technical formatting.

## M1.5 selection and diagnostics standard
- Liquid Glass Select is mandatory: compact for filters/sorting, inline for settings rows, field for forms/wizards. Use tokens, public width API and the existing Radix/overlay layer. MultiSelect shares the visual standard; ActionMenu retains action semantics. No app-local CSS or native-select substitutes.
- DiagnosticsPage is the desktop two-column Diagnostics Workspace and mobile BottomSheet. Use interactive DiagnosticSummary, compact DiagnosticItem, independent DiagnosticDetails and bounded DiagnosticHistory. Preserve selection/filter/scroll/sheet on background updates; no fictitious missing values.
- Full-width settings use public SettingsPage sectionLayout; other sections remain reading width. Global actions belong to PageHeading. ResourceSummary without onSelect is informational, never disabled-looking.
- All changed public contracts remain compatible; docs and SEL/DIA browser regressions are required.
