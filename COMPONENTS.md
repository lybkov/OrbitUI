# COMPONENTS.md — Каталог компонентов OrbitUI 0.20.0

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

Полный каталог остальных 50+ компонентов см. в [ORBITUI.md](./ORBITUI.md).
