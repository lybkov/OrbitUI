# COMPONENTS.md — Каталог компонентов OrbitUI 0.21.0

## Layout & Page Structure
- `Grid` (`mode="uniform" | "bento" | "single"`, `columns?`, `minItemWidth?`, `gap?`), `GridItem` (`span`, `rowSpan`)
- `Stack` (`gap`, `align`, `justify`), `Inline` (`gap`, `align`, `justify`, `wrap`)
- `PageContainer` (`heading?`, `toolbar?`, `contentWidth?`, `padded?`, `loading?`, `error?`, `onRetry?`)
- `PageHeading` (`breadcrumbs?`, `onBack?`, `eyebrow?`, `title`, `description?`, `actions?`, `divider?`, `headingLevel?`)
- `PageTabs` (`tabs: PageTabItem[]`, `value?`, `defaultValue?`, `onValueChange?`, `variant?: "underline" | "pill"`)
- `PageSection` (`title?`, `description?`, `actions?`, `loading?`, `error?`, `onRetry?`)

## Cards, Metrics & Actions
- `Card` (`radius?: "sm" | "md" | "lg" | "hero"`, `density?: "compact" | "normal" | "comfortable"`, `flat?`)
- `SectionCard` (`title?`, `description?`, `icon?`, `status?`, `actions?`, `footer?`, `loading?`, `error?`)
- `MetricCard` (`title`, `value`, `unit?`, `delta?`, `trend?`, `icon?`, `secondaryMetrics?`, `chartData?`, `chartTone?`, `span?`, `variant?`)
- `BentoGrid`, `BentoCell`, `BentoCard`, `BentoMetric`, `BentoProgress`, `BentoChart`, `BentoStatus`, `BentoActivity`, `BentoCalendar`, `BentoQuickActions`
- `ActionBar` (`primaryAction?`, `secondaryActions?`, `overflowActions?`, `bulkActions?`, `selectedCount?`, `filters?`, `viewMode?`, `onViewModeChange?`, `sticky?`)

## Typography
- `Heading` (`level?: 1 | 2 | 3 | 4`, `variant?: "page" | "section" | "card" | "metric"`, `tabular?`)
- `Text` (`as?`, `size?: "body" | "caption" | "metric"`, `weight?`, `tone?`, `tabular?`)
- `Caption` (`tone?`, `tabular?`), `Mono` (`as?`, `tone?`, `tabular?`)

## App Identity (M18)
- `AppIcon` (`appId`, `name`, `icon?`, `color?`, `customSvg?`, `size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | number`, `variant?: "gradient" | "solid" | "monochrome"`, `shape?: "rounded" | "square" | "maskable"`, `appearance?: "auto" | "light" | "dark"`, `decorative?`)
- Catalog & helpers: `APP_IDENTITY_ICONS`, `APP_IDENTITY_ICON_NAMES`, `APP_IDENTITY_PALETTE`, `APP_IDENTITY_GEOMETRY`, `pickAppIdentityColor(appId, explicitColor?)`, `getAppIdentityIcon(name?)`, `isAppIdentityIconName(value)`, `getAppIdentityMonogram(name)`

## System & Settings (M01, M05, M08)
- `AppShell`: supports `AppNavItem.group`, `AppNavItem.children`, `defaultExpanded`, `expandedNavIds`, `onExpandedNavIdsChange`, `layoutMode?: "default" | "wide" | "fullscreen" | "shell-less"`, and `preserveScroll`.
- `SettingsRegistry`: includes standard `"about"` section; `AboutSettings`, `AppVersionBadge`, `formatAppVersion`.
- `GeneralSettings`: `timezone`, `language`, `dateFormat`, `timeFormat`, `firstDayOfWeek`, `onReset`.
- `AppearanceSettings`: `theme`, `accentColor`, `density`, `glassEffects`, `animations`, `sidebarCollapsed`, `defaultCollectionView`, `onReset`.
- `LogViewer`: `LogLevel = "debug" | "info" | "warn" | "error" | "critical"`, compact/table view toggle, entry detail & clipboard copy.

Полный каталог остальных 50+ компонентов см. в [ORBITUI.md](./ORBITUI.md).

## R18.1 — standard interfaces (0.25.0)

ProfileMenu/UserProfile share compact Auth profile content. Popover, menus, Select, Tooltip and dialog/search
surfaces share overlayLayer and --overlay-* tokens. ContextMenu and nested Dropdown menus are public.
DiagnosticsPage supports structured DiagnosticRecord.fields, local component search, five state filters,
locale/timeZone and sequential mobile details. AppShell/navigationPath and SettingsSectionLink variant="card"
provide scoped system navigation. Full contracts and migration: [README](README.md#r181--universal-overlays-and-system-workspaces-0250), [MIGRATION](MIGRATION.md).

## R18.2 — Sidebar, Favorites removal & Icon Constructor (0.26.0)

- `AppShell`: tooltips are shown only in collapsed icon-only Sidebar; navigation favorites (`favoriteNavIds`, `onToggleFavorite`) are removed.
- `IdentityDesigner` & `IdentityIconPreview`: two-column sticky preview constructor with 135 categorized searchable icons (`APP_IDENTITY_ICON_CATALOG`, `APP_IDENTITY_ICON_CATEGORIES`), `ICON_PRESETS` (`ecosystem`, `solid`, `minimal`, `monogram`), 8 `ICON_COLOR_PALETTES`, `applyIconPreset`, `createDefaultEcosystemIcon`, radial center (`gradient_cx`, `gradient_cy`), `font_weight`, Color Picker + HEX inputs, sliders, and multi-context previews (16/32/48/64px, Header, Tab, Login, PWA Maskable, light/dark).

## R18.3 — Universal ColorPicker & AppIcon Fidelity (0.26.1)

- `ColorPicker`: universal OrbitUI Popover-based color picker with 2D HSV area, hue slider, curated swatches, manual `#RRGGBB` HEX input, standard overlay positioning, and light/dark themes; reused directly in `IdentityDesigner` and Foundation PWA settings.
- `AppIcon`: renders custom `src` images without painting fallback gradient/solid backgrounds behind user-created transparent or custom-radius icons, falling back cleanly on load error.
- `IdentityIconPreview`: aligns maskable safe-zone clamping identically with Foundation backend `icon_safe_bounds`.

## 0.37.1 — Popover Arrow Audit & Unification (`ORBITUI_POPOVER_ARROW_01.2`)

- Enabled unified Liquid Glass Popover arrows (`showArrow = true` by default, opt-out via `showArrow={false}`) on `ColorPicker`, `AccentColorPicker`, `DatePicker`, `DateRangePicker`, `TimePicker`, and `FilterPanel` (on desktop/tablet; mobile `BottomSheet` remains arrow-free).
- Kept arrows disabled on `MultiSelect`, `TimezoneSelect`, `Select`, `DropdownMenu`, `ContextMenu`, `Modal`, `ConfirmDialog`, `BottomSheet`, `Toast`, `GlobalSearch`, and `Tooltip`.
- Added soft `--data-[state=open]` trigger highlight on `ColorPicker` and `TimePicker` triggers without layout shift.

## 0.37.0 — Liquid Glass Popover Arrow (`ORBITUI_POPOVER_ARROW_01.1`)

- `PopoverArrow`: redesigned with a smooth Liquid Glass S-curve geometry (`28px` base width, `14px` protrusion, `3–4px` rounded tip, `arrowPadding = 6`, `sideOffset = 18`), unified `--overlay-bg` / `--overlay-border` contour, subtle inner rim highlight, and zero seams.
- Trigger active state: open `Popover` / `ProfileMenu` / `ServiceSwitcher` triggers receive soft `--accent-soft` background highlight via `[aria-haspopup][data-state="open"]` and `[aria-haspopup="dialog"][aria-expanded="true"]` without layout shift.

## 0.36.0 — Popover Arrow (`ORBITUI_POPOVER_ARROW_01`)

- `Popover`: added optional `showArrow?: boolean` (default `false`), `arrowPadding?: number` (default `14`), and `sideOffset?: number` props. Renders seamless `PopoverArrow` (`14×7px`, rounded tip, unified `--overlay-bg` / `--overlay-border` across Light, Dark, and Liquid Glass themes) with automatic side flipping, resize/scroll tracking, and non-overlapping scrollable content.
- `ProfileMenu`, `UserProfile`, `ServiceSwitcher`, `ServiceStatus`, `ActionMenu`, and `AppShell` collapsed sidebar submenu `Popover`: enable `showArrow` on desktop/tablet by default while keeping mobile `BottomSheet` arrow-free.
- `DropdownMenu`, `Select`, `ContextMenu`, `Modal`, `ConfirmDialog`, `BottomSheet`, `Toast`, `GlobalSearch`, and `Tooltip`: unchanged (no Popover arrows).

## 0.34.0 — ContextRail, MediaLightbox, SafeMarkdown & DebugLayoutOverlay

- `ContextRail` & `AppShell.contextRail`: collapsible right context rail with compact strip (`44px`), independent scroll, `localStorage` persistence (`orbitui:context-rail-collapsed`), and mobile/tablet `BottomSheet` trigger; zero layout impact when omitted.
- `MediaLightbox` & `isSafeMediaUrl`: fullscreen gallery for images & video, `1x–3x` zoom, keyboard/touch navigation, loading/error states, `useScrollLock`, and automatic video pause on close/switch.
- `SafeMarkdown` & `sanitizeMarkdownUrl`: React-tree Markdown renderer without `dangerouslySetInnerHTML`, blocking raw HTML, unsafe URL protocols, and uncontrolled external `<img>` requests.
- `DebugLayoutOverlay` (`@lybkov/orbitui/debug`): dev-only layout bounds, breakpoint, and horizontal overflow inspector; isolated in subpath export so production bundles exclude it completely.
