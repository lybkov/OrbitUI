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

## M1.5.1 mandatory application shell and dialog standard
- **ServiceSwitcher is mandatory** in every working application's AppShell, integrated into the Sidebar logo; it cannot be disabled. OrbitUI does not perform direct network requests or hardcode service URLs: Foundation provides `serviceSwitcherItems`, `serviceSwitcherLoading`, `serviceSwitcherError`, `onRefreshServices`, and `currentServiceUrl` from Deploy (`name`, `url`, `icon`, `icon_svg`). Desktop: popover; mobile: BottomSheet. `AppShell showServiceSwitcher` (since 0.13.0) and `serviceSwitcherUrl` / `apiUrl` (since 0.31.0) are deprecated and **ignored**. A service missing from the menu is fixed in Deploy settings, never with a local catalog.
- **Adaptive windows**: use `AdaptiveDialog` (Modal at ≥768 px, BottomSheet below; breakpoint = `useIsMobileViewport`, no User-Agent sniffing) for ordinary dialogs/forms and `Wizard` for multistep flows. Keep form state in the host (controlled fields): the presentation switches on resize/rotation and Wizard keeps its step. Structure: header / internally scrolling content / footer with actions; BottomSheet is bottom-anchored, honors safe-area and the visual viewport (keyboard), blocks background scroll/interaction and overlays the bottom navigation. `footerLayout="row"` puts compact mobile actions in one row.
- **Scenario choice**: `ChoiceList`/`ChoiceItem` (`options: {id,title,description?,icon?,disabled?}[]`, `onSelect(id)`) — compact interactive rows with icon, title, description and chevron. Selecting opens the scenario immediately and never confirms or creates anything. In `Wizard` mark such a step `choice: true` (no primary button, no progress, not counted) and advance with `useWizardNavigation().next()`. `OptionCard` stays for compatibility but is not the scenario-choice standard. Progress `n/m` is shown only when more than one counted step exists.
- **Select/MultiSelect**: the selected option's icon is shown in the closed Select in all variants (no reserved space without an icon); on mobile closed controls and options/rows are at least 44 px, desktop density is unchanged.

## Архитектурные правила стандартизации
- OrbitUI — единственный источник стандартного дизайна.
- Готовые составные компоненты имеют приоритет над самостоятельной сборкой интерфейса из примитивов.
- Обновление версии библиотеки должно сопровождаться проверкой актуальности используемых компонентов.
- Стандартные страницы и разделы запрещено дублировать внутри приложений.
- Недостающие универсальные возможности реализуются в OrbitUI.
- Бизнес-логика остаётся в приложении.
- Устаревшие реализации должны удаляться после миграции.
- Стандартные элементы интерфейса (включая пункт «Настройки» в сайдбаре и мобильной навигации `AppShell`) создаются и упорядочиваются библиотекой OrbitUI (`settingsPath` / `settingsAccess`).
- Приложения передают только функциональные разделы, маршруты и права доступа; структура стандартных элементов не зависит от порядка входного массива навигации.
- Локальное дублирование стандартных компонентов и переопределение структуры сайдбара запрещены; обновление зависимости сопровождается проверкой актуальности контракта.
- **Resource Layout Standard:** `ResourceCollection` в режиме `grid` растягивает ячейки (`orb:items-stretch`) и обёртки (`orb:h-full`), `ResourceCard` имеет `orb:h-full` и нижний слот `footer` (`orb:mt-auto`). Динамические блоки и индикатор прогресса (`OperationProgress` с `reserveProgress`) должны резервировать пространство, чтобы карточки не меняли высоту.
- **Application Loading Lifecycle:** для первоначальной инициализации приложения используется `AppBootstrap` (`ready` / `error` / `onRetry`), который до готовности отображает исключительно `AppLoader` (Fluid Shape без каркаса `AppShell`, логотипа и видимого текста); фоновые обновления не размонтируют `AppShell`.

## M9.4 Design & Integration Standard (v0.20.0)
- **Layout System:** использовать `Grid` (`mode="uniform" | "bento" | "single"`), `Stack` и `Inline` вместо ручных inline-сеток и `flex`-обёрток. Отступ между карточками — `16 px` (`--gap`), между секциями — `24 px` (`--section-gap`).
- **Page Structure (Classic):** использовать `PageContainer`, `PageHeading` (с разделителем под заголовком и Breadcrumbs/Actions) и `PageSection`. При загрузке отображать пустую область с `PageLoader` (Fluid Shape), без скелетонов.
- **Card System (Elevated):** `Card` и `SectionCard` используют скругление `12 px` (`--card-radius`), тень `--shadow-elevated` и плотность по умолчанию `Normal` (`16 px`).
- **MetricCard (Horizontal) & ActionBar (Elevated):** `MetricCard` — горизонтальная компоновка с поддержкой `unit`, `secondaryMetrics` и `chartData` (Area Glass). Для панелей действий использовать `ActionBar` (`8 px` между элементами, без локального поиска по умолчанию).
- **Typography (Classic):** использовать `Heading`, `Text`, `Caption`, `Mono`.
- **Integration Audit:** перед сдачей приложений запускать `npx orbitui audit --dir .` и устранять все подтверждённые нарушения (неопределённые/устаревшие токены, несуществующие `orb:*` классы, локальные дубликаты штатных компонентов).
