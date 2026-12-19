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
