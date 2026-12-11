# ORBITUI.md — Справочник разработчика `@lybkov/orbitui`

Краткая самодостаточная инструкция для разработки приложений на базе **OrbitUI** без обращения к исходникам проекта My.

## 1. Установка и подключение

```bash
npm install github:lybkov/orbitui#v0.1.1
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
      <AppShell appName="Application" pageTitle="Главная" navigation={navigation}>
        <BentoGrid>
          <MetricCard span={3} title="Показатель" value={128} />
        </BentoGrid>
      </AppShell>
    </OrbitProvider>
  );
}
```

## 2. Обязательные правила

1. **Не настраивать Tailwind CSS вручную** — `@lybkov/orbitui/styles.css` уже содержит скомпилированный CSS, токены, материалы и шрифт `Inter Variable`.
2. **Оборачивать корень приложения в `<OrbitProvider>`** — он инициализирует `QueryClientProvider`, `ThemeProvider`, `TooltipProvider` и `ToastProvider`.
3. **Использовать `<AppShell>` как единую оболочку** — она включает фиксированный Header, плавающий Sidebar, мобильный TopBar, нижний Dock (`.orb-dock`) с шторкой «Ещё», `ServiceSwitcher` и `GlobalSearch` (`Cmd+K` / `Ctrl+K`).
4. **Не дублировать `ServiceSwitcher` и не подменять его статическим списком** — по умолчанию он использует `https://my.lybkov.ru/api/v1/public/services/menu`, кэширует ответ в `localStorage` и безопасно рендерит SVG через `DOMParser`.
5. **Использовать CSS-токены** (`--bg`, `--surface`, `--raised`, `--input`, `--text`, `--heading`, `--secondary`, `--muted`, `--border`, `--divider`, `--accent`, `--accent-ink`, `--accent-solid`, `--accent-soft`, `--success`, `--warning`, `--danger`) вместо захардкоженных цветов.
6. **Единый стандарт загрузки — Fluid Shape**: не использовать сторонние спиннеры или `animate-spin`. Для любых состояний загрузки применять `FluidLoader`, `InlineLoader`, `PageLoader`, `AppLoader` или `PageSkeleton`.
7. **Неизменность геометрии фонового интерфейса**: открытие любых модальных и немодальных всплывающих окон (`Modal`, `BottomSheet`, `ConfirmDialog`, `GlobalSearch`, `Popover`, `DropdownMenu`, `ServiceSwitcher`, `Tooltip`) не должно сдвигать или сжимать фоновый интерфейс (`0 px`). Запрещено добавлять `padding-right` / `margin-right` на `body`; для кастомных оверлеев использовать `useScrollLock(open)` / `acquireScrollLock()`.

## 3. Провайдер и оболочка

- `OrbitProvider`: пропсы `queryClient?`, `defaultTheme?` (`"light" | "dark" | "system"`), `defaultAccentColor?`, `defaultDensity?` (`"compact" | "normal" | "wide"`), `defaultGlassEffects?`, `defaultAnimations?`, `defaultSidebarCollapsed?`, коллбэки `onUserThemeChange?`, `onUserAccentChange?`.
- `useTheme()` / `useOptionalTheme()`: `{ theme, resolvedTheme, accentColor, density, glassEffects, animations, sidebarCollapsed, setTheme, setThemeMode, toggleTheme, setAccentColor, setDensity, setGlassEffects, setAnimations, setSidebarCollapsed }`.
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
- `MetricCard` (`title`, `value`, `subtitle?`, `delta?`, `trend?: "up" | "down" | "neutral"`, `icon?`, `tone?`, `span?`, `footer?`, `onClick?`)
- `BentoCard` (`title`, `description?`, `icon?`, `href?`, `actions?`, `footer?`)
- `BentoMetric` (`title`, `value`, `unit?`, `meta?`, `icon?`, `loading?`, `error?`, `onRetry?`)
- `BentoProgress` (`title`, `value`, `unit?`, `subtitle?`, `percent`, `tone?`, `progressLabel`, `loading?`, `error?`)
- `BentoChart` (`title`, `facts?: BentoChartFact[]`, `children`, `footer?`)
- `BentoActivity`, `BentoStatus` (`title`, `loading?`, `error?`, `empty?`, `children`)
- `BentoCalendar` (`title`, `items: BentoCalendarItem[]`, `todayDate`, `locale?`)
- `BentoQuickActions` (`columns?: 2 | 3 | 4`, `children`)

### Карточки, графики, таблицы, календари
- `Card` (`radius?: "md" | "lg" | "hero"`, `flat?`) и `CardHeader` (`title`, `description?`, `icon?`, `end?`, `headingLevel?`)
- `ChartFrame` (`series: ChartSeriesPoint[]`, `type?: "area" | "bar"`, `targetLine?: { value, label? }`, `unit?`, `height?`, `onPointClick?`)
- `DonutChart` (`segments: DonutSegment[]`, `centerValue?`, `centerLabel?`, `height?`) и `Sparkline` (`data: number[]`, `tone?`, `width?`, `height?`)
- `DataTable` (`rows`, `rowId`, `columns: DataTableColumn[]`, `selectable?`, `selectedIds?`, `onSelectionChange?`, `loading?`)
- `Timeline` (`items: TimelineItem[]`)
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
- `Modal`, `BottomSheet`, `AdaptiveDialog` (`open`, `onOpenChange`, `title`, `description?`, `size?`, `footer?`)
- `ConfirmDialog`, `DestructiveDialog` (`open`, `title`, `description`, `onConfirm`, `tone?`, `pending?`, `error?`)
- `FormDialog` (`open`, `title`, `submitLabel`, `onClose`, `onSubmit`, `dirty?`, `pending?`, `error?`)
- `Popover`, `DropdownMenu` (`DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`), `Tooltip`
- `ScrollArea` (`orientation?: "vertical" | "horizontal" | "both"`, `maxHeight?`, `maxWidth?`, `scrollbarGutter?`, `ref`)
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` (`variant?: "pill" | "underline"`)
- `useToast()` -> `pushToast({ title, description?, tone?, action?, persistent? })`
- `Badge` (`tone?`), `Chip` (`onRemove?`), `IconTile` (`icon?`, `size?`, `tone?`), `Avatar` (`name?`, `src?`, `size?`), `Divider`, `Spinner`
- `ServiceStatus` (`state: ServiceState`, `serviceName?`, `detail?`, `pendingCount?`)
- `ServiceSwitcher` (`apiUrl?`, `currentServiceUrl?`, `refreshIntervalMs?`)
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
- `renderErrorPageHtml(options)` и `@lybkov/orbitui/error-page.html` — автономный CSP-безопасный HTML-вариант `ErrorPage` без React и внешних CDN для серверных маршрутов (например, `/auth/callback`).
- `Spinner` (обратно-совместимая обёртка над `FluidLoader`)

### Выбор компонента отображения ошибки
- `ErrorPage` — неизвестный маршрут, фатальная ошибка приложения (`ErrorBoundary`), ошибка первичной загрузки, отказ/сбой авторизации, недоступность приложения.
- `ErrorState` — локальная ошибка загрузки внутри страницы, карточки или секции, не ломающая остальной интерфейс.
- `Alert` — встроенное предупреждение или ошибка валидации в форме/секции.
- `Toast` (`useToast`) — кратковременное уведомление о результате пользовательского действия.

### Стабильная геометрия `ScrollArea` и вложенные слои (`OverlayLayerContext`)
- `ScrollArea` по умолчанию резервирует `scrollbar-gutter: stable` для `orientation="vertical"` и `"both"`, чтобы динамическое переполнение не смещало содержимое (отключается через `scrollbarGutter={false}`).
- `OverlayLayerContext` автоматически вычисляет `depth`, `zIndex`, `dialogZIndex` и `portalContainer` для `header`, `body` и `footer` в `Modal` и `BottomSheet` на любом уровне вложенности и блокирует закрытие родителя по `Escape` / `PointerDownOutside`, пока открыт дочерний слой.
