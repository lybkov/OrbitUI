# ORBITUI.md — Справочник разработчика `@lybkov/orbitui`

Краткая самодостаточная инструкция для разработки приложений на базе **OrbitUI** без обращения к исходникам проекта My.

## 1. Установка и подключение

```bash
npm install github:lybkov/OrbitUI#v0.12.0
```

Входная точка приложения:

```tsx
import { OrbitProvider, AppShell, BentoGrid, MetricCard } from "@lybkov/orbitui";
import "@lybkov/orbitui/styles.css";
import { Home } from "lucide-react";

const navigation = [{ id: "home", label: "Главная", to: "/", icon: Home }];

export default function App() {
  return (
    <OrbitProvider>
      <AppBootstrap ready={isReady} error={initError} onRetry={retryInit}>
        <AppShell appName="Application" pageTitle="Главная" navigation={navigation} settingsPath="/settings">
          <BentoGrid>
            <MetricCard span={3} title="Показатель" value={128} />
          </BentoGrid>
        </AppShell>
      </AppBootstrap>
    </OrbitProvider>
  );
}
```

## 2. Обязательные правила

1. **Не настраивать Tailwind CSS вручную** — `@lybkov/orbitui/styles.css` уже содержит скомпилированный CSS, токены, материалы и шрифт `Inter Variable`.
2. **Оборачивать корень приложения в `<OrbitProvider>`** — он инициализирует `QueryClientProvider`, `ThemeProvider`, `TooltipProvider` и `ToastProvider`.
3. **Использовать `<AppShell>` как единую оболочку** — она включает плавающий Sidebar (с логотипом-переключателем `ServiceSwitcher`, основной навигацией, `GlobalSearch` (`Cmd+K` / `Ctrl+K`), профилем с индикатором системного статуса, настройками и управлением сворачиванием) и мобильный нижний Dock (`.orb-dock`) с шторкой «Ещё».
4. **Не дублировать `ServiceSwitcher` и не подменять его локальным каталогом** — OrbitUI не выполняет сетевых запросов и не содержит зашитых адресов сервисов; список приложений из Deploy (`items`, `isLoading`, `isError`, `onRefresh`, `currentServiceUrl`) передаётся через публичный контракт `AppShell` / `ServiceSwitcher` из Foundation, а SVG безопасно рендерится через `DOMParser`.
5. **Использовать CSS-токены** (`--bg`, `--surface`, `--raised`, `--input`, `--text`, `--heading`, `--secondary`, `--muted`, `--border`, `--divider`, `--accent`, `--accent-ink`, `--accent-solid`, `--accent-soft`, `--success`, `--warning`, `--danger`) вместо захардкоженных цветов.
6. **Единый стандарт загрузки — Fluid Shape**: не использовать сторонние спиннеры или `animate-spin`. Для любых состояний загрузки применять `FluidLoader`, `InlineLoader`, `PageLoader`, `AppLoader` или `PageSkeleton`.
7. **Неизменность геометрии фонового интерфейса**: открытие любых модальных и немодальных всплывающих окон (`Modal`, `BottomSheet`, `ConfirmDialog`, `GlobalSearch`, `Popover`, `DropdownMenu`, `ServiceSwitcher`, `Tooltip`) не должно сдвигать или сжимать фоновый интерфейс (`0 px`). Запрещено добавлять `padding-right` / `margin-right` на `body`; для кастомных оверлеев использовать `useScrollLock(open)` / `acquireScrollLock()`.
8. **Обязательное сохранение состояния интерфейса**: переключение вкладок браузера, возвращение фокуса, фоновая проверка авторизации, обновление данных, восстановление сети и переподключение SSE не должны приводить к сбросу состояния UI. Необходимо сохранять текущий маршрут, вертикальную и горизонтальную позиции прокрутки, открытые модальные окна и выпадающие списки, несохранённые данные форм, фильтры, сортировку, пагинацию, активные внутренние вкладки, раскрытые элементы и выбранные объекты.
   - **Запрещено**: повторно монтировать `AppShell` и текущую страницу при фоновых обновлениях; заменять отображаемый интерфейс индикатором первоначальной загрузки при фоновых запросах; сбрасывать локальное состояние компонентов при обновлении данных; использовать `localStorage` или `sessionStorage` для маскировки ошибок жизненного цикла; отключать проверку авторизации или фоновую синхронизацию ради сохранения состояния.
   - `AppLoader` применяется только при первоначальной инициализации приложения, а не при фоновой проверке действующей сессии.
   - OrbitUI отвечает за стабильность состояния собственных компонентов; приложение отвечает за стабильность жизненного цикла `AppShell`, страниц, провайдеров, авторизации и управления данными.
   - Сохранение состояния не должно ослаблять безопасность: при выходе из аккаунта, подтверждённом истечении сессии, отзыве прав или смене пользователя защищённое состояние должно быть корректно очищено.
   - Обязательны регрессионные браузерные тесты сохранения состояния при переключении вкладок и фоновых обновлениях. (`ORBITUI.md` — единый источник этих требований.)

## 3. Провайдер и оболочка

- `OrbitProvider`: пропсы `queryClient?`, `defaultTheme?` (`"light" | "dark" | "system"`), `defaultAccentColor?`, `defaultDensity?` (`"compact" | "normal" | "wide"`), `defaultGlassEffects?`, `defaultAnimations?`, `defaultSidebarCollapsed?`, коллбэки `onUserThemeChange?`, `onUserAccentChange?`.
- `useTheme()` / `useOptionalTheme()`: `{ theme, resolvedTheme, accentColor, density, glassEffects, animations, sidebarCollapsed, setTheme, setThemeMode, toggleTheme, setAccentColor, setDensity, setGlassEffects, setAnimations, setSidebarCollapsed }`.
- `UserProfile` (0.17.0): универсальное меню пользователя (аватар, имя, роль, «Редактировать профиль», «Выйти», тема). Данные и обработчики передаются пропсами; не зависит от Auth SDK. В `AppShell` — `user.avatarUrl`, `onEditProfile`; «Настройки» остаются непосредственно над профилем.
- `AppShell`:
  - `appName?: string`, `appLogo?: ReactNode`, `pageTitle?: string`
  - `navigation?: AppNavItem[]` (`{ id, label, mobileLabel?, to?, href?, icon, badge?, pinned?: "bottom", keywords?, onClick? }`)
  - `activePath?: string`, `onNavigate?: (to: string, item?: AppNavItem) => void` (работает как с `react-router-dom`, так и без роутера)
  - `searchProvider?: SearchProvider | SearchProvider[]`, `searchProviders?: SearchProvider[]`, `searchEntries?: SearchEntry[]`, `searchContext?: string` (`GlobalSearch` и `ServiceSwitcher` всегда активны)
  - `serviceSwitcherUrl?: string`, `currentServiceUrl?: string`
  - `serviceStatus?: { state: ServiceState; serviceName?: string; detail?: string; pendingCount?: number }`
  - `user?: { name?: string; roleLabel?: string; accountKey?: string | null }`, `onLogout?: () => void`, `headerActions?: ReactNode`
- `AuthScreen`: `appName?`, `logo?`, `subtitle?`, `loginLabel?`, `retryLabel?`, `status?: "idle" | "loading" | "error" | "session_expired" | "access_denied" | "offline"`, `errorMessage?`, `onLogin?`, `onRetry?`, `showHttpsBadge?`, `footer?`, `children?`.

## 4. Каталог компонентов

### Композиции страниц и Bento
- `PageContainer` (`toolbar?`, `contentWidth?: "full" | "reading"`)
- `PageHeading` (`title`, `eyebrow?`, `description?`, `actions?`)
- `PageToolbar` (`rows: ToolbarRow[]`, `ariaLabel?`)
- `BentoGrid` (`columns?: 12 | 6 | 2 | 1`, `onLayoutChange?`) и `BentoCell` (`span`, `maxColumns?`)
- `MetricCard` (`variant?: "default" | "metric-progress"`, `title`, `value`, `unit?`, `subtitle?`, `delta?`, `trend?: "up" | "down" | "neutral"`, `icon?`, `tone?`, `span?`, `action?`, `progress?`, `progressLabel?`, `progressValue?`, `loading?`, `error?`, `onRetry?`, `empty?`, `emptyText?`, `footer?`, `onClick?`) и `MetricProgressCard`
- `BentoCard` (`title`, `description?`, `icon?`, `href?`, `actions?`, `footer?`)
- `BentoMetric` (`title`, `value`, `unit?`, `meta?`, `icon?`, `loading?`, `error?`, `onRetry?`)
- `BentoProgress` (`title`, `value`, `unit?`, `subtitle?`, `percent`, `tone?`, `progressLabel`, `loading?`, `error?`)
- `BentoChart` (`title`, `facts?: BentoChartFact[]`, `children`, `footer?`)
- `BentoActivity`, `BentoStatus` (`title`, `loading?`, `error?`, `empty?`, `children`)
- `BentoCalendar` (`title`, `items: BentoCalendarItem[]`, `todayDate`, `locale?`)
- `BentoQuickActions` (`columns?: 2 | 3 | 4`, `children`)

### Карточки, графики, таблицы, календари
- `Card` (`radius?: "md" | "lg" | "hero"`, `flat?`) и `CardHeader` (`title`, `description?`, `icon?`, `end?`, `headingLevel?`)
- `AreaChart` (`variant?: "glass" | "default"`, по умолчанию `"glass"`) и `ChartFrame` (`series: ChartSeriesPoint[]`, `type?: "area" | "bar"`, `variant?: "glass" | "default"`, `targetLine?: { value, label? }`, `unit?`, `height?`, `loading?`, `error?`, `onRetry?`, `emptyTitle?`, `emptyDescription?`, `onPointClick?`)
- `DonutChart` (`segments: DonutSegment[]`, `centerValue?`, `centerLabel?`, `height?`) и `Sparkline` (`data: number[]`, `tone?`, `width?`, `height?`)
- `DataTable` (`rows`, `rowId`, `columns: DataTableColumn[]`, `selectable?`, `selectedIds?`, `onSelectionChange?`, `loading?`)
- `Timeline` (`items?: TimelineItem[]`, `groups?: TimelineGroup[]`, `variant?: "list" | "feed"`, `timeColumnWidth?: number`)
- `ContextRail` (`surface?: "panel" | "frameless"`, `mobileMode?: "bottom-sheet" | "inline"`, `collapsible?`, `collapsed?`, `onCollapsedChange?`)
- `HistoryCard` (`title`, `summary?: HistorySummaryFact[]`, `toolbar?`, `pagination?`), `HistoryTable` (`rows`, `rowId`, `columns`, `state`), `Pagination` (`page`, `pageSize`, `total`, `shownCount`, `onPageChange`)
- `ProgressBar` (`percent`, `tone?`, `indeterminate?`) и `ProgressCell` (`label`, `value`, `semantics`)
- `BentoTracker` (`title`, `current`, `target`, `unit?`, `presets?`, `onAdd?`) и `InlineQuickEntry` (`placeholder?`, `presets?`, `onSubmit`)
- `EntityCard`, `ResourceCard`, `IntegrationCard`, `LimitCard`
- `KanbanBoard` (`columns`, `onCardClick?`, `onAddCard?`, `onMoveCard?`), `FileManager` (`path`, `entries`, `onNavigatePath?`), `LogViewer` (`logs`, `onClear?`)
- `CalendarView` (`month`, `selectedDate`, `events: CalendarEvent[]`, `timeZone`, `onMonthChange`, `onSelectDate`), `AgendaList`, `EventGroup`, `EventListItem`, `DateTile`, `RelativeDate`
- `NotificationCard` (`title`, `message?`, `level?: "info" | "success" | "warning" | "error"`, `timestamp?`, `source?`, `unread?`, `actions?`)
- `SortableList` (`items`, `onReorder`, `renderItem`)

### Формы и выбор
- `Button` (`variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "danger" | "quick"`, `loading?`)
- `IconButton` (`aria-label`, `size?: "sm" | "md" | "lg"`, `shape?: "square" | "circle"`, `active?`)
- `Input` (`label?`, `error?`, `hint?`, `prefix?`, `suffix?`), `Textarea` (`label?`, `error?`)
- `NumberInput` (`value`, `onChange`, `min?`, `max?`, `step?`, `unit?`)
- `OTPInput` (`value`, `onChange`, `onComplete?`, `length?`)
- `MultiSelect` (`options`, `value`, `onChange`, `searchable?`)
- `TimePicker` (`value`, `onChange`, `presets?`)
- `FileUpload` (`files`, `onChange`, `accept?`, `multiple?`, `maxSizeBytes?`)
- `Checkbox` (`checked?`, `onCheckedChange?`, `label?`, `description?`, `error?`)
- `Switch` (`checked`, `onCheckedChange`, `label?`, `description?`)
- `Select` (`label?`, `value?`, `options?: SelectOption[]`, `onValueChange?`, `placeholder?`)
- `SegmentedControl` (`options: { id, label, icon? }[]`, `value`, `onChange`)
- `DatePicker` (`value: DateOnly | null`, `onChange`), `DateRangePicker` (`value: PeriodValue`, `onChange`, `timeZone`)
- `FilterPanel` (`activeCount`, `chips?: ActiveFilterChip[]`, `onReset?`, `onApply?`, `children`)
- `ThemeSelector`, `AccentColorPicker`
- `SettingsGroup`, `SettingsCard`, `SettingRow` (`title`, `subtitle?`, `icon?`, `control?`, `children?`)

### Диалоги, меню, индикаторы и состояния
- `Modal`, `BottomSheet`, `AdaptiveDialog` (`open`, `onOpenChange`, `title`, `description?`, `size?`, `footer?`, `footerLayout?: "stack" | "row"` — мобильная раскладка действий)
- `ChoiceList` (`options: ChoiceOption[]`, `onSelect(id)`) и `ChoiceItem` — универсальный выбор сценария компактными строками (`ChoiceOption`: `id`, `title`, `description?`, `icon?`, `disabled?`)
- `ConfirmDialog`, `DestructiveDialog` (`open`, `title`, `description`, `onConfirm`, `tone?`, `pending?`, `error?`)
- `FormDialog` (`open`, `title`, `submitLabel`, `onClose`, `onSubmit`, `dirty?`, `pending?`, `error?`)
- `Popover`, `DropdownMenu` (`DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`), `Tooltip`
- `ScrollArea` (`orientation?: "vertical" | "horizontal" | "both"`, `maxHeight?`, `maxWidth?`, `scrollbarGutter?`, `ref`)
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` (`variant?: "pill" | "underline"`)
- `useToast()` -> `pushToast({ title, description?, tone?, action?, persistent? })`
- `Badge` (`tone?`), `Chip` (`onRemove?`), `IconTile` (`icon?`, `size?`, `tone?`), `Avatar` (`name?`, `src?`, `size?`), `Divider`, `Spinner`
- `ServiceStatus` (`state: ServiceState`, `serviceName?`, `detail?`, `pendingCount?`)
- `ServiceSwitcher` (`items?`, `isLoading?`, `isError?`, `onRefresh?`, `currentServiceUrl?`, `appName?`, `appLogo?`, `collapsed?`, `side?`, `align?`)
### Загрузка и состояния (Fluid Shape)

Единый стандарт индикатора загрузки OrbitUI — **Fluid Shape** (`.orbit-fluid-shape`, цвет из `--accent`, цикл 3s `ease-in-out`, поддержка `prefers-reduced-motion`).

| Компонент | Когда использовать | Основные пропсы |
|-----------|-------------------|-----------------|
| `FluidLoader` | Базовый индикатор | `size?: 16 \| 24 \| 32 \| 44 \| 64` (по умолчанию `44`), `label?` |
| `InlineLoader` | Внутри кнопок, форм, строк | `size?: 16 \| 24` (по умолчанию `16`), `label?` |
| `PageLoader` | Загрузка содержимого Workspace | `label?` (текст 13 px под индикатором 44 px с отступом 20 px) |
| `AppLoader` | Полноэкранный запуск и проверка доступа | `appName?`, `logo?`, `label?`, `fullscreen?: boolean` |
| `PageSkeleton` | Известная геометрия контента | `variant?: "bento" \| "cards" \| "table" \| "list" \| "form"`, `rows?` |

- `SkeletonBlock`, `EmptyState`, `ErrorState`, `OfflineNotice`, `PermissionDenied`, `Alert`
- `ErrorPage` (`code?`, `title?`, `description?`, `appName?`, `logo?`, `technicalCode?`, `requestId?`, `retryAfter?`, `primaryAction?`, `secondaryAction?`) — полноэкранная страница ошибок (`400`, `401`, `403`, `404`, `429`, `500`, `502`, `503`, `504`, `"offline"`, `"unknown"`).
- `renderErrorPageHtml(options)`, `renderErrorPageTemplate()`, `@lybkov/orbitui/error-page.html` и `@lybkov/orbitui/error-page-template.html` — автономный CSP-безопасный HTML-вариант `ErrorPage` без React, Node.js на запрос и внешних CDN для серверных маршрутов (например, `/auth/callback`). Запрещено дублировать HTML-разметку и CSS страницы ошибок внутри приложений-потребителей — серверные приложения должны использовать поставляемый шаблон `@lybkov/orbitui/error-page-template.html` с безопасным экранированием параметров.
- `Spinner` (обратно-совместимая обёртка над `FluidLoader`)

### Выбор компонента отображения ошибки
- `ErrorPage` — неизвестный маршрут, фатальная ошибка приложения (`ErrorBoundary`), ошибка первичной загрузки, отказ/сбой авторизации, недоступность приложения.
- `ErrorState` — локальная ошибка загрузки внутри страницы, карточки или секции, не ломающая остальной интерфейс.
- `Alert` — встроенное предупреждение или ошибка валидации в форме/секции.
- `Toast` (`useToast`) — кратковременное уведомление о результате пользовательского действия.

### Выравнивание карточек Bento (`BentoGrid`, `BentoCell`, `BentoCard`)
- `BentoGrid` использует `items-stretch`, `BentoCell` растягивает вложенную карточку на всю высоту ряда, а `BentoCard`, `BentoMetric`, `BentoProgress`, `BentoChart` и остальные Bento-виджеты занимают `h-full` с вертикальным распределением содержимого (`flex-col justify-between`). Высота ряда определяется самой высокой карточкой автоматически без фиксированной высоты в пикселях; на мобильном в отдельных рядах карточки сохраняют естественную высоту.

### Стабильная геометрия `ScrollArea` и вложенные слои (`OverlayLayerContext`)
- `ScrollArea` по умолчанию резервирует `scrollbar-gutter: stable` для `orientation="vertical"` и `"both"`, чтобы динамическое переполнение не смещало содержимое (отключается через `scrollbarGutter={false}`).
- `OverlayLayerContext` автоматически вычисляет `depth`, `zIndex`, `dialogZIndex` и `portalContainer` для `header`, `body` и `footer` в `Modal` и `BottomSheet` на любом уровне вложенности и блокирует закрытие родителя по `Escape` / `PointerDownOutside`, пока открыт дочерний слой.

## 5. Материалы интерфейса и Elevated Glass

OrbitUI разделяет три поверхностных слоя:
- **Glass (`.glass`, `.orb-card`)** — базовая оболочка (`AppShell`, Sidebar, Header, карточки) с низкой непрозрачностью (`--glass-bg`, `--card-background`) и мягкой тенью.
- **Modal Glass (`.modal-panel`)** — модальные окна (`Modal`, `ConfirmDialog`, `Drawer`, `BottomSheet`) со scrim-подложкой (`--modal-scrim`), размытием `32px` и сатурацией `105%`.
- **Elevated Glass (`.orb-popover`, `.orb-tooltip`)** — выраженный слой для немодальных всплывающих компонентов поверх карточек, графиков, таблиц и модальных окон.

### Спецификация Elevated Glass
- **Токены**: `--elevated-bg`, `--elevated-fallback`, `--elevated-border`, `--elevated-shadow`, `--elevated-blur: 24px`, `--elevated-saturation: 140%`, `--tooltip-shadow`.
- **Светлая тема**: фон `rgba(250, 251, 253, 0.96)`, fallback `#fafbfd`, граница `1px solid rgba(15, 23, 42, 0.10)`, двойная тень `0 12px 32px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.08)`.
- **Тёмная тема (`[data-theme="dark"]` / системная тёмная)** : фон `rgba(35, 42, 54, 0.96)`, fallback `#232a36`, граница `1px solid rgba(255, 255, 255, 0.14)`, двойная тень `0 12px 32px rgba(0, 0, 0, 0.42), 0 2px 6px rgba(0, 0, 0, 0.24)`.
- **Область применения**: `ServiceSwitcher`, `ActionMenu`, `DropdownMenu`, `ContextMenu`, `Popover`, `Select`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `TimePicker`, `ProfileMenu` и аналогичные немодальные всплывающие панели; `Tooltip` использует компактный вариант `.orb-tooltip` с ослабленной тенью `--tooltip-shadow`.
- **Fallback и доступность**: при отсутствии поддержки `backdrop-filter`, при `[data-glass="off"]` или `@media (prefers-reduced-transparency: reduce)` используется непрозрачный фон `--elevated-fallback` с сохранением границ и теней; полностью совместим с `OverlayLayerContext`.
- **Запрет**: не использовать акцентный цвет для фона Elevated Glass и не создавать отдельные реализации материала в компонентах или приложениях.

## 6. Area Glass (`AreaChart` / `ChartFrame`)

- **Назначение**: универсальный линейный график с градиентной заливкой под кривой для отображения временных рядов и последовательностей записей поверх карточек OrbitUI.
- **Визуальная спецификация**: плавная монотонная кривая (`smooth: 0.35`, `smoothMonotone: "x"`), цвет линии `--accent`, толщина `3 px`, круглые маркеры диаметром `8 px` (`--danger` при `isExceeded`), вертикальный градиент `34% -> 0%` от `--accent` до основания области построения, подписи значений `12 px` (`medium`), пунктирная горизонтальная сетка (`--divider`, без вертикальной сетки), подписи осей `11 px`, прозрачный фон, tooltip в стиле Elevated Glass (`--elevated-fallback` / `--border`), высота `180–220 px` (`204 px`) на Desktop и `150–180 px` (`168 px`) на Mobile.
- **Позиционирование подписей точек (`computeAreaGridLayout` / `computeAreaPointLabels`)**: внутренние горизонтальные отступы области построения `12 px` (Mobile) / `14 px` (Tablet/Desktop); минимальный зазор между подписями точек, подписями осей, всей горизонтальной линией лимита (`targetLine`) и её текстовой подписью — `>= 8 px`; последовательный каскад при конфликтах: (1) вертикальное смещение подписи, (2) перенос под точку (`position: "bottom"`), (3) альтернативное горизонтальное выравнивание (`left`/`center`/`right`), (4) скрытие подписи при неустранимом пересечении (значение остаётся доступным в `Tooltip`).
- **Выбор рендерера и ограничения**: `AreaChart` / Area Glass использует `CanvasRenderer` (`renderer: "canvas"`, с учётом `window.devicePixelRatio` и `tooltip.confine: true`) для устранения артефактов SVG `clipPath` и `LinearGradient` на WebKit / мобильном Safari; `BarChart` (`type="bar"`) и `DonutChart` сохраняют `SVGRenderer` (`renderer: "svg"`).
- **Масштабирование и интерполяция**: округлённая верхняя граница шкалы (`computeAreaScaleMax`) с учётом `targetLine` и `limitValue`, фактические значения без искусственных точек и отрицательных перегибов, учёт `prefers-reduced-motion`.
- **Состояния**: `0` точек (`EmptyState`), `1` точка (маркер с подписью без искусственной линии), `2` точки (линия с градиентом), `>=3` (Area Glass), нулевые значения, превышение лимита, `loading` (`PageLoader` только при пустых данных; при наличии предыдущих данных график сохраняется), `error` (`ErrorState`).
- **Обязательные правила жизненного цикла всех графических компонентов (`AreaChart`, `ChartFrame`, `DonutChart`)**:
  - Один экземпляр ECharts на жизненный цикл компонента: не пересоздавать экземпляр (`echarts.init` / `dispose`) при обновлении данных, параметров, периода, темы, акцентного цвета или размеров.
  - Инкрементальное обновление конфигурации: стабильные `id` серий и осей, `setOption(..., { notMerge: false })` по умолчанию и `replaceMerge` только при смене состава серий/графики; при неизменных данных и параметрах `setOption()` не вызывается.
  - Не сбрасывать состояние при фоновых обновлениях, переключении вкладок браузера или временном скрытии контейнера; не очищать график во время получения новых данных.
  - Не запускать повторную анимацию при фоновых обновлениях (анимация выполняется только при первичной отрисовке с учётом `prefers-reduced-motion`).
  - Единое измерение размеров контейнера (`clientWidth`/`clientHeight`, округление) с объединением событий `ResizeObserver` через `requestAnimationFrame` и отменой отложенных операций при размонтировании; вызов `resize()` только при фактическом изменении размеров; при обычном resize полная перестройка конфигурации не выполняется (подписи Area Glass пересчитываются только при изменении их раскладки).
  - Инициализировать график только при положительных фактических ширине и высоте контейнера (без использования резервной высоты при `height === 0`); при временном скрытии (`0×0`) не уничтожать экземпляр и не вызывать `resize` с нулевыми размерами, дождаться восстановления геометрии и применить актуальные данные; при `visibilitychange` (`visible`) проверять размеры без принудительного `resize` при неизменных габаритах; освобождать ресурсы (`dispose`) при фактическом размонтировании.

## 7. Metric Progress (`MetricCard variant="metric-progress"` / `MetricProgressCard`)

- **Структура**: 3 зоны внутри `Card` с `h-full`: (1) заголовок `16 px semibold` с `IconTile`, (2) основной показатель `36 px` (`line-height: 1.1`, `tabular-nums`) и подпись `12 px muted` сразу под заголовком (без разрыва `justify-between` между ними), (3) нижняя функциональная зона (`orb:mt-auto`) в двух вариантах: **Action** (полноширинная мягкая акцентная `Button variant="quick"`) или **Progress** (`ProgressBar` `6 px` с полной округлостью и строкой подписей `12 px`), либо компактная композиция при отсутствии нижней зоны.
- **Состояния**: поддержка `loading` (`SkeletonBlock`), `error` (`ErrorState` + `onRetry`), `empty`, `action.disabled` и пользовательских тем/акцентов.

## 8. Автономный HTML-вариант `ErrorPage`

- **Артефакт и контракт**: OrbitUI генерирует единый шаблон `@lybkov/orbitui/error-page-template.html` (`renderErrorPageTemplate()`) с полной HTML-разметкой, CSS-токенами (`data-tone`), условными секциями `<!--IF:...-->` (`RETRY_AFTER`, `ACTIONS`, `PRIMARY`, `SECONDARY`, `REQUEST_ID`) и поддержкой светлой/тёмной тем без React, Node.js на запрос и внешних CDN.
- **Интеграция и валидация**: подключаемое приложение обязано копировать `error-page-template.html` при сборке (завершая сборку ошибкой при отсутствии артефакта) и передавать в шаблон только структурированные экранированные параметры и проверенные URL (`/` или `http(s)://`). Дублирование HTML-разметки и CSS страницы ошибок в приложениях запрещено.

## 9. ActionMenu (Compact Actions)

### Визуальная спецификация Compact Actions
- **Ширина панели (Desktop/Tablet)**: `280 px` (`max-w-[calc(100vw-24px)]`).
- **Скругление панели**: `20 px`; **скругление кнопок**: `12 px`.
- **Внутренние отступы**: `12 px`; **расстояние между группами**: `8 px`.
- **Иконки**: быстрые действия `20 px`, текстовые пункты и кнопки управления `16 px`.
- **Кнопки управления**: `40 × 40 px`.
- **Типографика**: основной текст `14 px` (`20 px` line-height), подписи быстрых действий `12 px` (`16 px` line-height).
- **Палитра**: исключительно существующие токены OrbitUI (`--text`, `--muted`, `--secondary`, `--input`, `--divider`, `--accent-soft`, `--accent-ink`, `--danger`, `--icon-danger-bg`).

### Публичный API `ActionMenu`
- `trigger: ReactNode` — кнопка или элемент открытия меню.
- `open?: boolean`, `onOpenChange?: (open: boolean) => void` — опциональное управляемое состояние.
- `header?: { icon?: ActionMenuIcon; title: string; subtitle?: string }` — заголовок объекта.
- `quickActions?: ActionMenuQuickAction[]` — горизонтальная группа равноширинных кнопок (`id`, `label`, `icon`, `onSelect`, `href`, `target`, `rel`, `active`, `disabled`, `loading`, `closeOnSelect`).
- `actions?: ActionMenuItem[]` — список основных текстовых пунктов с иконками (плюс `confirm?: ActionMenuConfirm`).
- `controls?: ActionMenuControl[]` — панель компактных кнопок `40 × 40 px` с `tooltip`, `active`, `disabled`, `loading`, `closeOnSelect`.
- `dangerActions?: ActionMenuItem[]` — опасные действия в семантическом цвете `--danger` с поддержкой `ConfirmDialog` через `confirm`.
- `align?: "start" | "center" | "end"`, `side?: "top" | "right" | "bottom" | "left"`, `ariaLabel?: string`, `className?: string`.

### Правила композиции
- Все 5 групп необязательны; пустые массивы и отсутствующие группы не рендерятся.
- Разделители (`Divider`) отображаются исключительно между фактически присутствующими непустыми группами; лишние или висячие разделители запрещены.
- Запрещено помещать в `ActionMenu` предметную логику приложения и сетевые запросы.
- `DropdownMenu` сохраняется без изменений для простых списков пунктов.

### Адаптивное поведение
- **Desktop и Tablet (`>= 768 px`)**: всплывающая панель на базе `PopoverPrimitive` с автоматическим позиционированием (`collisionPadding={12}`), прокруткой через `ScrollArea` и закрытием по `Escape` или клику вне панели.
- **Mobile (`< 768 px`)**: аналогичная композиция групп внутри `BottomSheet` с заголовком `header?.title`.
- Корректное управление слоями и вложенными модалками через `OverlayLayerContext` (`zIndex`, `portalContainer`, `registerChildLayer`) без скачков интерфейса при открытии и закрытии.

### Управление состояниями
- `active` выделяет элемент акцентными токенами `--accent-soft` / `--accent-ink` с `aria-pressed`.
- `disabled` и `loading` блокируют повторный запуск действия (`disabled`, `aria-disabled`, `aria-busy`); при `loading` отображается `InlineLoader`.
- Поддерживается навигация с клавиатуры (`Tab`, `ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`, `Escape`).

### Правила применения Elevated Glass
- Всплывающая панель Desktop/Tablet использует класс `.orb-popover` (`--elevated-bg`, `--elevated-border`, `--elevated-shadow`, `--elevated-blur`, `--elevated-saturation`) с переопределением скругления `20 px` и автоматическим fallback при `[data-glass="off"]` / `prefers-reduced-transparency: reduce`.

### Пример интеграции
```tsx
<ActionMenu
  trigger={<IconButton aria-label="Действия"><MoreHorizontal className="w-4 h-4" /></IconButton>}
  header={{ icon: Server, title: "Proxmox VE", subtitle: "Контейнер 104" }}
  quickActions={[
    { id: "open", label: "Открыть", icon: ExternalLink, href: "https://example.com", target: "_blank", rel: "noopener noreferrer" },
    { id: "copy", label: "Адрес", icon: Copy, onSelect: handleCopy },
    { id: "check", label: "Проверить", icon: RefreshCw, loading: isChecking, onSelect: handleCheck },
  ]}
  actions={[
    { id: "history", label: "История проверок", icon: History, onSelect: openHistory },
    { id: "edit", label: "Редактировать", icon: Pencil, onSelect: openEdit },
  ]}
  controls={[
    { id: "fav", tooltip: "В избранное", icon: Star, active: isFav, onSelect: toggleFav },
    { id: "up", tooltip: "Переместить выше", icon: ArrowUp, disabled: isFirst, onSelect: moveUp },
  ]}
  dangerActions={[
    { id: "delete", label: "Удалить", icon: Trash2, confirm: { title: "Удалить?", description: "Действие необратимо." }, onSelect: handleDelete },
  ]}
/>
```


## Централизованный стандарт настроек (0.9.0)

Настройки реализуются только публичными компонентами OrbitUI. Запрещены локальные аналоги стандартных разделов, копирование компонентов, CSS-переопределения и сторонние UI-библиотеки. Приложение поставляет данные/API/обработчики, библиотека — оформление, тексты, иконки, порядок и универсальное поведение.

`SettingsRegistry(capabilities, additional)` включает неизменяемые стандартные определения. Группы: application («Приложение»), integrations («Интеграции»), maintenance («Обслуживание»). Пустые группы скрыты. Стандартные разделы нельзя переименовать, заменить или переставить приложением.

| ID | Название | Иконка | Tone | Группа/порядок | Условие |
|---|---|---|---|---|---|
| appearance | Оформление | Palette | accent | application/10 | Всегда |
| general | Основные | Settings | neutral | application/20 | Всегда |
| security | Безопасность и сессии | Lock | warning | application/30 | authenticated |
| auth | Авторизация | ShieldCheck | success | integrations/10 | auth |
| notifications | Уведомления | Bell | warning | integrations/20 | notifications |
| system | Состояние системы | Activity | success | maintenance/100 | Всегда |

Тоны используют существующие IconTile и semantic tokens. Не входят в стандарт: сервисы, учёт времени, импорт/экспорт, резервное копирование. Дополнительные разделы регистрируются уникальным lowercase ID, description, group, Lucide icon, tone, order. Не регистрируйте будущие функции и не показывайте неподдерживаемые действия.

```tsx
const registry = new SettingsRegistry({ authenticated: true, auth: true }, [
  { id: "repository", title: "Репозитории", description: "Подключение источника кода",
    group: "integrations", order: 30, icon: FolderGit2, tone: "accent" }
]);
<SettingsPage registry={registry} activeId={sectionFromRouter}
  href={id => `/settings/${id}`} onNavigate={navigateSettings}
  renderSection={section => renderSupportedContent(section.id)} />
// Передайте результат registry.searchEntries(href, navigateSettings) в AppShell.searchEntries.
```

SettingsPage использует SettingsNavigation → SettingsCategory → SettingsSectionLink и SettingsSectionPage. Пункт — настоящая ссылка; доступны новая вкладка, модификаторы и прямой URL. Router принадлежит приложению: он синхронизирует activeId с pushState/popstate, поддерживает reload и восстанавливает прокрутку. Стрелка возврата ведёт в корень настроек, дополнительное боковое меню не создаётся. При смене раздела оболочка AppShell остаётся смонтированной. Не меняйте ключ оболочки из-за polling/focus/SSE.

Отдельного поиска настроек нет. GlobalSearch индексирует разделы и стандартные параметры, capability-фильтрацию и прямые ссылки. Разделы не скрываются в dropdown. Одноколоночные группы адаптируются к ширине экрана, текст переносится, строки имеют touch target не менее 44px. Компоненты используют текущую светлую/тёмную/системную тему и подходят для PWA без отдельных стилей.

Содержимое: AppearanceSettings переиспользует ThemeSelector/AccentColorPicker/Select/Switch, включая плотность, матовое стекло и анимации. Опциональный onChange получает полный AppearancePreferences для сохранения сервером. GeneralSettings содержит timezone и children дополнительных параметров. SessionSettings получает subject, expiresAt, optional onLogout и children только поддерживаемого управления сессиями. AuthSettings/NotificationSettings используют IntegrationSettingsCard: status/error/actions/children для issuer/connection, token, test и diagnostics; действий без предоставленных обработчиков нет. SystemStatusSettings получает versions/statuses, показывает только реальные значения, версия Auth SDK добавляется лишь при фактическом использовании SDK. SecretInput никогда не принимает существующее значение секрета от сервера: configured=true означает только его наличие, пустая строка сохраняет существующий секрет по контракту API приложения.

Состояния: section loading → PageSkeleton, error → Alert, dirty → уведомление. Приложение хранит черновики отдельно от фоновых данных, не перезаписывает dirty forms при focus/polling, блокирует потерю черновика при полном закрытии вкладки, показывает результат сохранения/ошибку и предоставляет повтор. Не сбрасывайте форму при сетевой ошибке или 401 reauthentication; секреты не сохраняются в localStorage/sessionStorage/URL. При logout/revocation очищаются секреты/черновики. Долгие операции не блокируют навигацию shell. Повторная авторизация остаётся ответственностью API приложения, настройки библиотеки не создают собственный login.

Пример полной интеграции без API приложения: showcase/SettingsDemo.tsx. Публичные типы и компоненты экспортированы из корня пакета; прежние SettingsGroup/SettingsCard/SettingRow/ThemeSelector/AccentColorPicker сохраняются.

ServiceSwitcher обязателен в рабочем AppShell. Свойство showServiceSwitcher устарело с 0.13.0 (значение игнорируется, удалите его; удаление — в следующей мажорной версии). Отсутствие сервиса в меню исправляется в настройках My, а не локальным списком или скрытием кнопки.


## Infrastructure and Settings Standard (0.10.0)

SettingsPage обязателен, отдельный поиск настроек запрещён. Вместо «Все настройки» — компактная стрелка с accessible name «Назад к настройкам» слева от заголовка. Вложенная SettingsCard с тем же title не повторяет заголовок. Универсальны только application/integrations/maintenance; дополнительные группы задаются третьим аргументом SettingsRegistry. Приложение может передать дополнительные параметры третьим аргументом searchEntries; стандартные theme/accent/density/glass/animations/timezone/session/issuer/notification-token/versions индексируются библиотекой.

InfrastructureCard обязателен для инфраструктурных ресурсов. Он не содержит маршрутов/API/названий поставщиков. title/icon/state обязательны; description/uptimeSeconds/cpu/memory/storage/metrics/statuses/actions/menuActions/warnings/error/dataState опциональны. state: running/stopped/unavailable/loading/error. dataState: partial/stale. Для stopped/unavailable/error живые измерения не выдаются за актуальные. Loading использует Skeleton; ошибка и предупреждения находятся внутри карточки. Отсутствующие метрики/история не создают пустых блоков. Высота карточки фиксирована по breakpoint, числа tabular, предупреждения ограничены собственной прокруткой; SVG обновляется без remount/анимации. Быстрые действия с иконками имеют aria-label/tooltip и повторяются в контекстном меню; additional menuActions добавляются без дублирования ID. Приложение управляет disabled/loading и выполняет действия.

CPU: {value:number|null,unit:'ratio'|'percent',history?:readonly(number|null)[]}. unit задаётся явно для значения и истории. memory/storage: {usedBytes:number|null,totalBytes?:number|null}. В байтах, без эвристик. thresholds: {warning:number,critical:number} всегда в процентах, default80/95, приложение может менять. Не показывайте график ранее двух реальных измерений. null/NaN — пропуск, а не0; история не синтезируется. Устаревание определяет приложение по реальному времени наблюдения.

Sparkline сохраняет data/tone/width/height/fill/ariaLabel/className и добавляет variant=line|area|bar, domain=[min,max], responsive. Без variant сохранён прежний fill. Фиксированный domain задаёт диапазон независимо от данных; null/нечисловые измерения оставляют пропуски и разрывают line/area. Без конечных измерений SVG не создаётся. При обновлении data сам SVG остаётся тем же.

formatBytes(value, locale?) принимает bytes, выводит бинарные Б/КиБ/МиБ/ГиБ (575467520→549 МиБ;4294967296→4 ГиБ). formatPercent(value,unit,locale?) требует ratio0–1 либо percent0–100 (.034964,ratio→3,5%). formatUptime(seconds) использует секунды (889279→10 д.7 ч.). formatDateTime(ISO/Date/Unix milliseconds,locale?,timeZone?) использует явный контракт Date; numeric — миллисекунды, не секунды. null/undefined/невалидное значение→«Нет данных». ProgressBar/ProgressCell переиспользуются, новые индикаторы-дубликаты не создаются.

Пример: `<InfrastructureCard title="Resource" icon={Server} state="running" cpu={{value:.035,unit:'ratio',history:measurements}} memory={{usedBytes:575467520,totalBytes:4294967296}} />`. Данные/история поступают от приложения; демонстрационные данные разрешены только в явно обозначенном showcase. Визуальный эталон: showcase/InfrastructureDemo.tsx; baseline screenshots и проверки стабильности — tests/e2e/infrastructure.spec.ts. Light/dark/system, accent/density/glass/animations наследуются от OrbitProvider. Локальные реализации/копирование/CSS-override запрещены.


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

SettingsRegistry includes the reserved standard diagnostics section when capabilities.diagnostics=true. New applications with diagnostics must enable it; the opt-in preserves compatibility with older hosts without a diagnostics source. Do not register an application-local duplicate.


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
- **ServiceSwitcher is mandatory** in every working application's AppShell, integrated into the Sidebar logo; it cannot be disabled. OrbitUI is a pure UI library without hardcoded service URLs or direct network requests: Foundation fetches the menu from Deploy (`name`, `url`, `icon`, `icon_svg`) and passes `serviceSwitcherItems`, `serviceSwitcherLoading`, `serviceSwitcherError`, `onRefreshServices`, and `currentServiceUrl` to `AppShell`. Desktop: popover; mobile: BottomSheet. `AppShell showServiceSwitcher` (since 0.13.0) and `serviceSwitcherUrl` / `apiUrl` (since 0.31.0) are deprecated and **ignored**. A service missing from the menu is fixed in Deploy settings, never with a local catalog.
- **Adaptive windows**: use `AdaptiveDialog` (Modal at ≥768 px, BottomSheet below; breakpoint = `useIsMobileViewport`, no User-Agent sniffing) for ordinary dialogs/forms and `Wizard` for multistep flows. Keep form state in the host (controlled fields): the presentation switches on resize/rotation and Wizard keeps its step. Structure: header / internally scrolling content / footer with actions; BottomSheet is bottom-anchored, honors safe-area and the visual viewport (keyboard), blocks background scroll/interaction and overlays the bottom navigation. `footerLayout="row"` puts compact mobile actions in one row.
- **Scenario choice**: `ChoiceList`/`ChoiceItem` (`options: {id,title,description?,icon?,disabled?}[]`, `onSelect(id)`) — compact interactive rows with icon, title, description and chevron. Selecting opens the scenario immediately and never confirms or creates anything. In `Wizard` mark such a step `choice: true` (no primary button, no progress, not counted) and advance with `useWizardNavigation().next()`. `OptionCard` stays for compatibility but is not the scenario-choice standard. Progress `n/m` is shown only when more than one counted step exists.
- **Select/MultiSelect**: the selected option's icon is shown in the closed Select in all variants (no reserved space without an icon); on mobile closed controls and options/rows are at least 44 px, desktop density is unchanged.

## Standard AppearanceSettings (0.14.0+)

> Все приложения на OrbitUI должны использовать библиотечный AppearanceSettings для стандартного раздела оформления. Самостоятельная реализация этого раздела в приложениях не допускается.

- **Назначение**: готовый универсальный раздел настроек оформления для всех приложений на OrbitUI без локальной сборки примитивов и CSS-переопределений.
- **Структура (фиксированный порядок)**:
  1. Заголовок «Оформление» (`Palette` `IconTile`, описание «Тема, акцентный цвет, плотность и визуальные эффекты», разделитель).
  2. Выбор темы — 3 визуальные карточки (`ThemeSelector` `variant="preview"`: `Светлая`, `Тёмная`, `Системная`) с миниатюрами, индикатором выбора, клавиатурной доступностью и фактической активной темой в системном режиме.
  3. Выбор акцентного цвета и 4. Предпросмотр (`AccentColorPicker`: HEX, «Сбросить», «По умолчанию», «Свой цвет», предпросмотр на реальных компонентах).
  5. Плотность интерфейса (`SegmentedControl`: `Компактная`, `Обычная`, `Широкая`).
  6. Эффект матового стекла (`SettingRow` + `Switch`).
  7. Плавные переходы (`SettingRow` + `Switch`).
- **Контракт (`AppearanceSettingsProps`)**:
  - `onChange?: (value: AppearancePreferences) => void`
  - `value?: Partial<AppearancePreferences>`
  - `disabled?: boolean`
  - `syncNote?: string | false` (по умолчанию `false` — текст о синхронизации с аккаунтом отображается только при явной передаче приложением).
- **Интеграция**:
  ```tsx
  <OrbitProvider>
    <AppearanceSettings onChange={(prefs) => void saveAppearance(prefs)} />
  </OrbitProvider>
  ```
- **Адаптивность и темизация**: единые дизайн-токены OrbitUI, поддержка светлой/тёмной/системной тем, произвольного акцентного цвета, `prefers-reduced-motion`, мобильных экранов без замены карточек темы и `SegmentedControl` на выпадающие списки.
- **Совместимость**: прежний проп `onChange` полностью сохранён; для standalone-использования `ThemeSelector` сохраняет все варианты (`preview`, `compact`, `inline`, `field`).

## Orbit Geometry Avatars (0.18.0+)

Централизованная коллекция из 48 уникальных геометрических SVG-аватаров в стилистике Bauhaus (6 категорий по 8 аватаров: `abstract`, `animals`, `nature`, `space`, `plants`, `tech`), без внешних сетевых/CDN-зависимостей, теней и 3D-эффектов, оптимизированная для размеров от `24×24 px`.

- **Экспорты**: `ORBIT_GEOMETRY_CATEGORIES`, `ORBIT_GEOMETRY_AVATARS`, `getOrbitGeometryAvatar(id)`, `getOrbitGeometryDataUri(id)`, `OrbitGeometryAvatar`.
- **Идентификаторы**: `geometry-abstract-01`..`08`, `geometry-animals-01`..`08`, `geometry-nature-01`..`08`, `geometry-space-01`..`08`, `geometry-plants-01`..`08`, `geometry-tech-01`..`08`.
- **Использование**: `<OrbitGeometryAvatar id="geometry-abstract-01" size="md" />` или `<Avatar src={getOrbitGeometryDataUri("geometry-abstract-01")} />`.

## M9.1 Standard Components (0.19.0+)

- **Orbit Avatar System**: `Avatar` (`size?: 24 | 32 | 40 | 48 | 64 | 96 | "sm" | "md" | "lg"`, `shape?: "circle" | "rounded"`, `geometryId`, `seed`, `loading`), `AvatarGroup` (`max`), `AvatarPicker` (`AdaptiveDialog`), `AvatarCollection`, `AvatarUpload`, `AvatarCropper`, `LEGACY_AVATAR_IDS`, `isLegacyAvatarId`, `resolveAvatarSrc`.
- **PasswordInput**: `<PasswordInput label="Пароль" showStrength requirements={[...]} confirmAgainst={...} />` — классический ввод пароля на базе `Input` с переключением видимости, предупреждением Caps Lock и проверкой совпадения.
- **SearchInput**: `<SearchInput value={query} onChange={setQuery} onDebouncedChange={fetchItems} debounceMs={300} loading={isFetching} />` — мягкий filled-поиск для локальной и серверной фильтрации таблиц/коллекций.
- **Breadcrumbs**: `<Breadcrumbs items={[{ label: "Приложения", href: "/admin/applications" }, { label: "My" }]} maxItems={4} />` — навигационная цепочка со сворачиванием промежуточных пунктов в многоточие.
- **CodeBlock**: `<CodeBlock code={json} language="json" filename="config.json" lineNumbers collapsible masked />` — безопасная подсветка синтаксиса без `dangerouslySetInnerHTML`, однострочный режим (`singleLine`), копирование (заблокировано для скрытых секретов) и обработка ошибок буфера обмена (`onCopyError`).
- **KeyValueList**: `<KeyValueList items={[...]} groups={[...]} embedded />` — единая карточка параметров (или встраиваемый список без внешней рамки при `embedded`) с приоритетом маскирования секретов над `badge`/кастомными элементами.

## R18.1 — standard interfaces (0.25.0)

ProfileMenu/UserProfile share compact Auth profile content. Popover, menus, Select, Tooltip and dialog/search
surfaces share overlayLayer and --overlay-* tokens. ContextMenu and nested Dropdown menus are public.
DiagnosticsPage supports structured DiagnosticRecord.fields, local component search, five state filters,
locale/timeZone and sequential mobile details. AppShell/navigationPath and SettingsSectionLink variant="card"
provide scoped system navigation. Full contracts and migration: [README](README.md#r181--universal-overlays-and-system-workspaces-0250), [MIGRATION](MIGRATION.md).
