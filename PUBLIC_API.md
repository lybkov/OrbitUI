# OrbitUI 1.0.0 Public API (`PUBLIC_API.md`)

`@lybkov/orbitui` exposes a single stable root entry point, a stylesheet entry, a dev-only debug entry, and static error page templates. Deep imports into `dist/` or internal files are private.

## 1. Package Entry Points (`package.json#exports`)

| Import Path | Target | Purpose |
|---|---|---|
| `@lybkov/orbitui` | `./dist/index.js` (`./dist/index.d.ts`) | All public React components, hooks, theme utilities, types, and `ORBITUI_VERSION` |
| `@lybkov/orbitui/styles.css` | `./dist/styles.css` | Tailwind CSS v4 + OrbitUI design tokens, Liquid Glass materials, and overlay animations |
| `@lybkov/orbitui/debug` | `./dist/debug.js` (`./dist/debug.d.ts`) | Dev-only `DebugLayoutOverlay` and `DebugLayoutOverlayProps` |
| `@lybkov/orbitui/error-page.html` | `./dist/error-page.html` | Pre-rendered standalone HTTP/network error page |
| `@lybkov/orbitui/error-page-template.html` | `./dist/error-page-template.html` | Standalone error page HTML template |

Machine-readable symbol snapshot (451 root exports, 3 debug exports): [`public-api.snapshot.json`](./public-api.snapshot.json).

## 2. Public Surface by Category

### Shell, Navigation & Identity
- `OrbitProvider`, `AppShell`, `normalizeAppNavigation`
- `ServiceSwitcher`, `ServiceStatus`, `resolveServiceStatusSummary`, `serviceMenuUtils` (`loadCachedMenu`, `saveCachedMenu`, `clearCachedMenu`, `parseMenuResponse`, `parseSafeSvg`, `normalizeServiceOrigin`, `validatePublicMenuUrl`)
- `ProfileMenu`, `UserProfile`, `getUserInitials`
- `AppIcon`, `IdentityDesigner`, `IdentityIconPreview`, `createDefaultEcosystemIcon`, `applyIconPreset`, `APP_IDENTITY_PALETTE`, `APP_IDENTITY_ICON_CATALOG`, `APP_IDENTITY_ICON_CATEGORIES`, `APP_IDENTITY_ICON_NAMES`
- `Breadcrumbs`, `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `PageTabs`, `PageContainer`, `PageHeading`, `PageSection`, `PageToolbar`, `ContextRail`, `Layout`, `SectionCard`
- `GlobalSearchProvider`, `useGlobalSearch`, `readRecentSearchIds`, `writeRecentSearchId`, `clearRecentSearchIds`

### Core Controls & Forms
- `Button`, `IconButton`, `IconTile`, `Badge`, `Chip`, `Divider`, `Card`, `CardHeader`, `ActionBar`
- `Input`, `Textarea`, `NumberInput`, `PasswordInput`, `SearchInput`, `OTPInput`, `Checkbox`, `Switch`, `ChoiceList`, `SegmentedControl`
- `Select`, `MultiSelect`, `TimezoneSelect`
- `ColorPicker`, `DEFAULT_COLOR_SWATCHES`, `AccentColorPicker`
- `DatePicker`, `DateRangePicker`, `TimePicker`, calendar/date helpers (`addCalendarDays`, `formatDateFull`, `formatDateShort`, `formatPeriodLabel`, `getTodayInTimeZone`, `isValidDateOnly`, `resolvePeriodPreset`)
- `FileUpload`, `FileManager`, `InlineQuickEntry`, `Wizard`

### Overlays & Popovers
- `Popover` (`showArrow = false` by default, `arrowPadding = 6`, `sideOffset`), `PopoverArrow` (`28×14 px` Liquid Glass arrow)
- `ActionMenu` (`showArrow = true` on desktop, `BottomSheet` on mobile)
- `FilterPanel` (`showArrow = true` on desktop, `BottomSheet` on mobile)
- `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`
- `ContextMenu`, `Modal`, `BottomSheet`, `AdaptiveDialog`, `ConfirmDialog`, `DestructiveDialog`, `FormDialog`, `useIsMobileViewport`
- `Tooltip`, `TooltipProvider`, `ToastProvider`, `useToast`, `MediaLightbox`

### Data Display, Charts & Settings
- `MetricCard`, `MetricProgressCard`, `BentoGrid`, `BentoCard`, `BentoCell`, `BentoMetric`, `BentoChart`, `BentoProgress`, `BentoActivity`, `BentoCalendar`, `BentoQuickActions`, `BentoStatus`, `BentoTracker`, `ResourceCard`, `ResourceCollection`, `EntityCard`, `InfrastructureCard`, `IntegrationCard`, `LimitCard`
- `AreaChart`, `DonutChart`, `MultiSeriesChart`, `ChartFrame`, `Sparkline`, `useEChartsInstance`
- `DataTable`, `HistoryCard`, `HistorySummary`, `HistoryTable`, `Pagination`, `KeyValueList`, `KanbanBoard`, `SortableList`, `Timeline`, `LogViewer`, `CodeBlock`, `SafeMarkdown`
- `AgendaList`, `CalendarView`, `DateTile`, `EventGroup`, `EventListItem`, `RelativeDate`
- `SettingsPage`, `SettingsRegistry`, `SettingsGroup`, `SettingsCard`, `SettingRow`, `GeneralSettings`, `AppearanceSettings`, `SessionSettings`, `SystemStatusSettings`, `AuthSettings`, `ThemeSelector`

### Feedback, States, Auth & Avatars
- `Alert`, `NotificationCard`, `ProgressBar`, `ProgressCell`, `Spinner`
- `FluidLoader`, `InlineLoader`, `PageLoader`, `AppLoader`, `AppBootstrap`, `PageSkeleton`
- `EmptyState`, `ErrorState`, `OfflineNotice`, `PermissionDenied`, `SkeletonBlock`
- `AuthScreen`, `ErrorPage`, `renderErrorPageHtml`, `renderErrorPageTemplate`, `ERROR_PAGE_VARIANTS`
- `Avatar`, `AvatarGroup`, `AvatarPicker`, `AvatarCollection`, `AvatarCropper`, `AvatarUpload`, `OrbitGeometryAvatar`

### Theme, Tokens & Utilities
- `ThemeProvider`, `useTheme`, `useOptionalTheme`, `setDocumentThemeColor`
- `ACCENT_PRESETS`, `DEFAULT_ACCENT_COLOR`, `applyAccentTokensToDom`, `contrastRatio`, `deriveAccentTokens`, `normalizeHexColor`, `pickContrastingText`
- `cn`, `acquireScrollLock`, `releaseScrollLock`, `getScrollLockCount`, `useScrollLock`, `metrics`

### Adaptive overlay placement

Pass `placement={{ mode: "auto" }}` to `Popover` or `ActionMenu` to opt in to four-sided positioning. Existing `side` sets the preferred direction and `align` controls alignment. `placement.allowedSides` can restrict the candidate sides, and `mode: "fixed"` prioritizes the preferred side and constrains content to available space. The default `viewportPadding` is 12 px. Set `constrainSize: false` to retain the legacy sizing rules. `showArrow` controls arrow visibility and `sideOffset` sets the gap past the arrow. Omitting `placement` preserves previous positioning. ActionMenu on mobile continues to use BottomSheet.
