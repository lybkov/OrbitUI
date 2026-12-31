## 1.2.0

- Add opt-in four-sided positioning to ActionMenu and Popover.
- Keep adaptive arrows visible near viewport edges and reduce the distance to the trigger.
- Constrain overflowing content to the available space and preserve mobile BottomSheet behavior.

## 1.1.4

- Keep Tooltip trigger backgrounds unchanged when a tooltip opens, including on collapsed sidebar items. Preserve the active styling of menu and dialog triggers.
- Present diagnostic details in a BottomSheet on mobile while retaining the selected component when the sheet closes.

## 1.0.0 — ORBITUI_STABLE_RELEASE_01: First Stable Release

- **Stable Public API & SemVer:** Frozen and documented the 1.0.0 Public API (`PUBLIC_API.md`, `public-api.snapshot.json` with 451 root exports and 3 debug exports) and established Semantic Versioning policy (`VERSIONING.md`).
- **Component & Architecture Audit:** Completed full 10-category component audit (`COMPONENTS_AUDIT.md`), verified zero production vulnerabilities (`npm audit --omit=dev`), and exported `PopoverArrow` from the root entry point.
- **Backward Compatibility:** 100% compatible with `0.37.x` (`MIGRATION_1.0.md`).

## 0.37.1 — ORBITUI_POPOVER_ARROW_01.2: Popover Arrow Audit & Unification

- Enabled unified Liquid Glass `showArrow` (default `true`, configurable via `showArrow` prop) in `ColorPicker`, `AccentColorPicker`, `DatePicker`, `DateRangePicker`, `TimePicker`, and `FilterPanel` on desktop/tablet.
- Preserved arrow-free rendering on `MultiSelect`, `TimezoneSelect`, `Select`, `DropdownMenu`, `ContextMenu`, `Modal`, `ConfirmDialog`, `BottomSheet`, `Toast`, and `GlobalSearch`.
- Added open-state highlight on `ColorPicker` and `TimePicker` trigger buttons without shifting layout.

## 0.37.0 — ORBITUI_POPOVER_ARROW_01.1: Liquid Glass Popover Arrow

- Redesigned `PopoverArrow` to Liquid Glass geometry: `28px` base width, `14px` protrusion, `3–4px` rounded tip, smooth cubic-Bezier fillets into the panel contour, expressive translucent border, and subtle inner rim highlight.
- Updated `sideOffset` to `18px` and `arrowPadding` to `6px` when `showArrow` is enabled so the arrow never overlaps triggers or hides on compact sidebar buttons.
- Enabled soft `--accent-soft` active highlight on open Popover/ProfileMenu/ServiceSwitcher triggers without changing element dimensions.

## 0.36.0 — ORBITUI_POPOVER_ARROW_01: Popover Arrow

- Added `showArrow`, `arrowPadding`, and `sideOffset` support to `Popover` (disabled by default for backward compatibility) and exported `PopoverArrow`.
- Enabled contextual arrows by default on desktop/tablet for `ProfileMenu`, `UserProfile`, `ServiceSwitcher`, `ServiceStatus`, `ActionMenu`, and `AppShell` collapsed sidebar submenus (mobile `BottomSheet` remains arrow-free).
- Seamless SVG arrow geometry (`14×7px` with rounded tip) using `--overlay-bg` and `--overlay-border` tokens without seams, double borders, or double shadows across Light, Dark, and Liquid Glass themes.
- Added Popover Arrow examples (4 directions, default vs arrow, compact panel) to the OrbitUI showcase.

## 0.34.2 — Accent contrast and control regressions

- Preserve contrast on hover and apply contrast-aware ink to calendar text, links, focus rings, status indicators and selected summaries.
- Cover arbitrary HEX values and rendered states in Vitest and Playwright.
- Support standalone segmented controls and accessible profile editing.

## 0.34.0 — TELY-M03: ContextRail, MediaLightbox, SafeMarkdown, and Dev-only DebugLayoutOverlay

- **ContextRail & `AppShell` slot (`contextRail`):**
  - Added `ContextRail` component (Variant C — Collapsible Rail + Compact Strip) integrated into `AppShell` via optional `contextRail`, `contextRailTitle`, `contextRailCollapsible`, `contextRailCollapsed`, `defaultContextRailCollapsed`, `onContextRailCollapsedChange`, `contextRailCompactStrip`, and `contextRailWidth` props.
  - Zero DOM or layout impact when `contextRail` is omitted; renders inside OrbitUI `BottomSheet` on mobile/tablet (`< lg`).
- **MediaLightbox:**
  - Added universal gallery lightbox (`MediaLightbox`, `isSafeMediaUrl`) supporting single images, galleries, `<video>` playback, `1x–3x` zoom, keyboard navigation (`ArrowLeft`, `ArrowRight`, `+`, `-`, `0`, `Escape`), touch swipes, loading/error states, `useScrollLock`, and automatic video pause on close/slide switch.
- **SafeMarkdown:**
  - Added XSS-safe Markdown renderer (`SafeMarkdown`, `sanitizeMarkdownUrl`) without `dangerouslySetInnerHTML`, supporting headings, lists, tables, blockquotes, code blocks, formatting, and long-text wrapping while blocking raw HTML, `javascript:`/`data:` protocols, and uncontrolled external images.
- **DebugLayoutOverlay (`@lybkov/orbitui/debug`):**
  - Added dev-only layout diagnostics tool exported exclusively via `@lybkov/orbitui/debug` subpath (excluded from main `index.ts` entry and production bundles).

## 0.33.0 — FOUNDATION-UI-ERROR-01: Redesigned GeneralSettings, TimezoneSelect, and Unified ErrorPage

- **GeneralSettings & TimezoneSelect:**
  - Split `GeneralSettings` into two compact `SettingsGroup` blocks (`Язык и регион` and `Дата и время`) with `dividers={false}` to reduce visual noise.
  - Added `TimezoneSelect` component with searchable dropdown by city (RU/EN), IANA identifier, and UTC offset.
  - Added live date/time preview reflecting selected language, region, timezone, date format, time format, and first day of week.
  - Added optional `dividers?: boolean` prop to `SettingsGroup`.
- **Unified ErrorPage & Standalone HTML:**
  - Added `405`, `409`, and `422` variants to `ErrorPageCode` / `ERROR_PAGE_VARIANTS` and aligned all F04 titles (`401`, `502`, `unknown`, etc.).
  - Added HTTP status badge, `correlationId` support, collapsible technical details block, copy-diagnostics button, and live `Retry-After` countdown to both `ErrorPage` and `renderErrorPageHtml` / `renderErrorPageTemplate`.

## 0.32.0 — PULSE-M08: Dual-Theme IdentityDesigner, Accent Sync, and Safe `theme-color` Contract

- **Dual-theme editing & synchronization (`IdentityDesigner`):**
  - Added optional props `themeIcons`, `onThemeIconsChange`, `syncThemes`, `onSyncThemesChange`, `activeTheme`, `onActiveThemeChange`, `lightPreviewUrl`, and `darkPreviewUrl` while keeping `value` / `onChange` 100% backward compatible.
  - Initializes the editing tab to the active application theme (`useOptionalTheme()?.resolvedTheme`) when `activeTheme` is omitted.
  - Preserves unsaved edits when switching between light and dark themes; supports synchronized editing (`Единая иконка для обеих тем`) and independent per-theme editing.
- **Interface accent separation & sync (`IdentityDesigner`):**
  - Clarified icon palette section (`Палитра иконки`) and added a separate `Акцентный цвет интерфейса` section via `accentConfig` / `onAccentConfigChange` (`mode: "synced" | "independent"`).
  - Preview column renders live UI accent elements (`Основная кнопка`, `Активный элемент`) using `deriveAccentTokens()` with WCAG contrast guarantees in both light and dark themes.
- **Document `theme-color` contract (`ThemeProvider`):**
  - Added `manageThemeColor?: boolean` prop to `ThemeProviderProps` and exported `setDocumentThemeColor(color, managedBy)` so Foundation/applications can own `<meta name="theme-color">` without `ThemeProvider` overwriting it.

## 0.31.0 — UI-01: Unified Sidebar AppShell, Logo ServiceSwitcher, Bottom GlobalSearch, and Avatar System Status

- Removed the top utility controls bar and reserved top space from `AppShell` so workspace content starts directly at the top and uses full available width (preserving `layoutMode` constraints and preventing horizontal page overflow).
- Integrated `ServiceSwitcher` directly into the `Sidebar` application logo (with subtle dropdown indicator, collapsed/expanded support, loading/error/empty states, and `Popover` / `BottomSheet` positioning).
- Removed `DEFAULT_SERVICE_MENU_API_URL` and direct network fetching from `ServiceSwitcher` so OrbitUI remains a pure UI library without hardcoded service URLs; applications/Foundation pass `serviceSwitcherItems`, `serviceSwitcherLoading`, `serviceSwitcherError`, `onRefreshServices`, and `currentServiceUrl` via props (`apiUrl` and `serviceSwitcherUrl` are deprecated and ignored).
- Moved `GlobalSearch` trigger to the bottom section of `Sidebar` (icon + label + `⌘ K` / `Ctrl+K` shortcut when expanded; icon + Tooltip when collapsed; also accessible from mobile `"Ещё"` sheet), preserving `Cmd + K` / `Ctrl + K`.
- Integrated `ServiceStatus` into `UserProfile` avatar (no indicator when healthy, orange for warning, red for error/offline, neutral for unknown/paused/stale) and `ProfileMenuContent` (problem count and diagnostics navigation).
- Finalized `Sidebar` structure: Logo/ServiceSwitcher -> Main Navigation -> GlobalSearch -> Profile & System Status -> Settings -> Sidebar Collapse/Expand.

## 0.30.0 — DEPLOY-REGISTRY-R02: Switch ServiceSwitcher default source to Deploy

- Updated `DEFAULT_SERVICE_MENU_API_URL` from `https://my.lybkov.ru/api/v1/public/services/menu` to `https://deploy.lybkov.ru/api/v1/public/services/menu`.
- Preserved explicit `apiUrl` override, `localStorage` caching, offline/unavailable fallback, and public menu API contract.
- Updated `ORBITUI.md`, `README.md`, and `AGENTS.md` to reference Deploy as the service menu source.

## 0.29.0 — ORBITUI-LAYOUT-01: Compact AppShell without global Header

- Removed the global `Header` bar from `AppShell` standard layout, freeing top vertical workspace and removing header spacers/dividers.
- Moved `appLogo` and `appName` to the top of `Sidebar`; in collapsed state `Sidebar` displays only the logo (with tooltip) and navigation icons while preserving profile, settings, and collapse controls.
- Placed `ServiceStatus` (problem indicator), `ServiceSwitcher`, and `GlobalSearch` in that left-to-right order in the top-right corner of the workspace without a background panel, preserving `headerActions` and all existing props for full backward compatibility.
- Updated `AppShell` to let `PageHeading` always render page titles when the global header is absent.

## 0.26.1 — R18.3: Universal ColorPicker, AppIcon fidelity, and preview parity

- Added universal `ColorPicker` component (OrbitUI Popover positioning, 2D saturation/brightness canvas, hue slider, quick swatches, synchronized `#RRGGBB` HEX input, light/dark theme support) and reused it inside `IdentityDesigner`.
- Fixed `AppIcon` when rendering dynamic `src` images so fallback gradient/solid backgrounds and inset shadows are not painted behind custom or transparent application icons.
- Aligned `IdentityIconPreview` maskable safe-zone clamping identically with Foundation backend `icon_safe_bounds`.

## 0.26.0 — R18.2: Sidebar polish, Favorites removal, and Universal Icon Constructor

- Removed redundant tooltips (both Radix Tooltip and native `title`) from expanded Sidebar items and the collapse button; preserved tooltips in collapsed icon-only Sidebar.
- Completely removed navigation favorites (`favoriteNavIds`, `onToggleFavorite`, star buttons, and favorites section) from `AppShell`.
- Redesigned `IdentityDesigner` as a two-column desktop (sticky preview) / vertical mobile visual icon constructor with Ecosystem preset (default: 1:1, 24% radius, 52% symbol, 145° linear gradient), 3 additional presets (`Solid`, `Minimal`, `Monogram`), 8 Ecosystem color palettes, 135 categorized searchable Lucide icons (`APP_IDENTITY_ICON_CATALOG`), initials with font weights, SVG/PNG upload, linear/radial/solid/transparent fills, Color Picker + HEX inputs, geometry sliders, and multi-context previews (large, 16/32/48/64px, light/dark, browser tab, header, login, PWA maskable).
- Exported `APP_IDENTITY_ICON_CATALOG`, `APP_IDENTITY_ICON_CATEGORIES`, `ICON_COLOR_PALETTES`, `ICON_PRESETS`, `applyIconPreset`, `createDefaultEcosystemIcon`.

## 0.25.1 — R18.1 integration correction

- DiagnosticsPage retains its toolbar/summary while rendering dependency tabs through navigation/hideComponents slots; export pending state is independent of checks.
- onFilterChange lets hosts switch from dependency rows to component results without duplicating the workspace layout.
- v0.25.0 is immutable and unchanged.


## 0.25.0 — R18.1

- Unified existing overlay geometry, Liquid Glass tokens, motion, detached-anchor handling and shared dialog/search stacking; added standard Context Menu and nested Dropdown exports.
- Consolidated ProfileMenu/UserProfile/mobile profile content; current avatar, safe Auth link, logout; appearance controls stay in settings.
- Redesigned diagnostic summary/list/details/search/mobile flow; typed display fields, locale/time zone, collapsible technical details.
- Fixed Sidebar prefix matching that activated independent endpoints; retained independent group expansion, scoped settings navigation and one Header title.
- Added compact SettingsSectionLink card mode. No Foundation business logic or Auth changes.


- Add controlled IdentityDesigner and IdentityIconPreview public components for library icons, initials, SVG/PNG uploads, colors, gradients, geometry and maskable previews.
- Keep persistence, image validation/generation, permissions and PWA lifecycle in Foundation; OrbitUI receives configuration and callbacks only.
- Preserve the existing AppShell and AppIcon contracts.

## 0.23.3 — R16.5

- Upgrade Vitest devDependency to `^4.1.12` (eliminating critical `tinypool` and moderate `@vitest/mocker` audit advisories with 0 vulnerabilities).
- Resolve all 5 `react-hooks/exhaustive-deps` ESLint warnings in `AppShell`, `DiagnosticsPage`, and `Modal`/`BottomSheet` without disabling lint rules.

## 0.23.2 — R16.4

- Bound SystemStatusPopover to the padded overlay content width and wrap long diagnostic actions.
- Preserve neutral labels for unknown, paused and stale status with cached healthy checks.
- Give expanded Sidebar labels more room, preserve independent chevrons, and expose full labels through tooltips.

# 0.22.3

- Preserve application name beside the logo in AppShell and every AuthScreen state.
- Hide navigation group labels and separators by default; opt in with showNavigationGroupLabels.
- Remove GitHub Actions CI; preserve local validation and GitHub release through npm run release:github.

# 0.22.2

- **AppShell Sidebar Footer Order (F27):**
  - Standardized desktop sidebar footer order in `AppShell` so `UserProfile` renders before `customBottomItems` and `settingsItem` (`Настройки`), followed by the collapse toggle (`Свернуть` / `Развернуть`).

# 0.22.1

- **GlobalSearch Desktop Focus Restoration (O01, F07):**
  - Replaced reliance on Radix `FocusScope` unmount auto-focus (which failed under React StrictMode, keyboard Escape interception, and programmatic `setOpen` calls) with deterministic `GlobalSearchProvider` focus origin capture and restoration across Escape, close button, programmatic close, and non-navigating result selection.
  - Safely skips focus restoration when the trigger element is unmounted, the route changes, or focus was explicitly moved outside the dialog.
- **DiagnosticsPage `disabled` Status Support (O02, F14):**
  - Extended `DiagnosticStatus` with `"disabled"` (`"Отключён"` / `"Отключены"`) with neutral dashed/hollow styling distinct from `"unknown"`.
  - Updated `StatusIndicator`, `DiagnosticSummary`, `DiagnosticItem`, `DiagnosticDetails`, `DiagnosticHistory`, `DiagnosticsPage`, `diagnosticLabels` (keeping `disabled?: string` backwards-compatible), and `ServiceStatus` so disabled components are never counted as unhealthy (`error`/`warning`).

# 0.22.0

- **Controlled AppShell Sidebar (O01):**
  - Added `sidebarCollapsed?: boolean` and `onSidebarCollapsedChange?: (collapsed: boolean) => void` to `AppShellProps` with full controlled and uncontrolled mode support, preserving `useTheme()` fallback for existing consumers.
- **Public AppIcon & Safe Image/SVG Support (O02, O05):**
  - Exported `AppIcon`, `AppIconProps`, `AppIconSize`, `AppIconVariant`, `AppIconShape`, and `AppIconAppearance` from `@lybkov/orbitui`.
  - Added `src?: string | null` (validated `http:`/`https:`/`data:image/`/relative URLs with `onError` fallback) and `svg?: string | null` (sanitized via `parseSafeSvg`) to `AppIconProps`.

# 0.21.0

- **React 18 & 19 Compatibility & Packaging (R00.2):**
  - Converted `Button`, `Input`, `Select`, `PasswordInput`, `SearchInput`, `Textarea`, `IconButton`, and `ScrollArea` to `React.forwardRef` so refs work identically in React 18 and React 19.
  - Moved externalized libraries (`@radix-ui/*`, `@dnd-kit/*`, `@tanstack/react-query`, `echarts`, `ipaddr.js`, `lucide-react`) from `dependencies` to `peerDependencies` to prevent duplicate React/context instances in consumer builds.
- **AppShell Standardization (M01):**
  - Added navigation section grouping (`AppNavItem.group`), nested collapsible sub-sections (`AppNavItem.children`, `defaultExpanded`, `expandedNavIds`, `onExpandedNavIdsChange`), `layoutMode` (`"default" | "wide" | "fullscreen" | "shell-less"`), and scroll position preservation (`preserveScroll`).
- **Settings, GlobalSearch & LogViewer (M05, M06, M08):**
  - Added standard `"about"` section to `SettingsRegistry`, `AboutSettings`, `AppVersionBadge`, and `formatAppVersion`.
  - Expanded `GeneralSettings` (language, date format, time format, first day of week, reset) and `AppearanceSettings` (default sidebar state, default collection view, reset).
  - Updated `GlobalSearchProvider` to preserve query/scope within the session and call `scrollIntoView` on keyboard navigation.
  - Updated `LogViewer` per M08: added `"critical"` level, `"debug"` filter, `"compact" | "table"` view toggle, and entry detail panel with JSON copy.
- **App Identity (M18):**
  - Added `AppIcon`, `APP_IDENTITY_ICONS`, `APP_IDENTITY_ICON_NAMES`, `APP_IDENTITY_PALETTE`, `APP_IDENTITY_GEOMETRY`, `pickAppIdentityColor`, `getAppIdentityIcon`, `isAppIdentityIconName`, and `getAppIdentityMonogram` with gradient/solid/monochrome variants, Cyrillic & Latin monogram fallback, maskable geometry, and light/dark appearance support.

# 0.19.1

- **Security & Stability (M9.2):** `CodeBlock` and `KeyValueList` forbid copying hidden secrets and handle Clipboard API errors; `KeyValueList` prioritizes secret masking over `Badge` and custom elements and adds `embedded` mode; `Breadcrumbs` supports width-aware collapsing via `ResizeObserver`; `SearchInput` stabilizes debounce callbacks; `Badge` prevents full-width stretching inside flex columns.

# 0.19.0

- **Orbit Avatar System:** expanded `Avatar` (`24 | 32 | 40 | 48 | 64 | 96`, `shape`, deterministic colors, fallback icon, `onError` fallback, `loading` state), added `AvatarGroup`, `AvatarPicker`, `AvatarCollection`, `AvatarUpload`, `AvatarCropper`, and `LEGACY_AVATAR_IDS` / `isLegacyAvatarId` / `resolveAvatarSrc`.
- **PasswordInput (Classic):** password visibility toggle, Caps Lock warning, strength indicator, requirements checklist, confirmation mismatch, autocomplete & paste support.
- **SearchInput (Filled):** borderless filled search input with configurable debounce (300ms default), Escape clear, clear button, and loading indicator.
- **Breadcrumbs (Classic):** multi-level navigation trail with icons, collapsible ellipsis (`maxItems`), and `aria-current="page"`.
- **CodeBlock (Classic):** safe React-token syntax highlighting (JSON, Python, JavaScript, YAML, Bash, SQL, XML), line numbers, wrap, collapse, single-line mode, copy confirmation, and secret masking/reveal.
- **KeyValueList (Classic):** grouped key-value cards with icons, statuses, links, copy, secret masking/reveal, empty fallback, and responsive layout.

# 0.18.0

- **Orbit Geometry:** added centralized collection of 48 unique Bauhaus/geometric SVG avatars across 6 categories (`abstract`, `animals`, `nature`, `space`, `plants`, `tech`; 8 per category), exported via `ORBIT_GEOMETRY_AVATARS`, `ORBIT_GEOMETRY_CATEGORIES`, `getOrbitGeometryAvatar`, `getOrbitGeometryDataUri`, and `OrbitGeometryAvatar`.

# 0.17.1

- **UserProfile:** role label is visible in the expanded Sidebar trigger (name + role), not only inside the open menu.

# 0.17.0

- **UserProfile:** universal sidebar/mobile user menu (`avatar`, name, role, «Редактировать профиль», «Выйти», theme) independent of host auth libraries. Wired into `AppShell` via `user.avatarUrl` and `onEditProfile`. Settings remain directly above the profile block. Escape / outside click close via `Popover`.

# 0.16.0

- **Standard change (Resource Layout & Loading Standard):**
  - Added `AppBootstrap` (`ready`, `error`, `onRetry`) for unified initial application loading (renders only centered Fluid Shape `AppLoader` without `AppShell`, logo, or visible text until ready; renders `ErrorState` on initialization failure).
  - Updated `ResourceCollection` grid (`orb:items-stretch`, `orb:h-full` item wrappers) and `ResourceCard` (`orb:h-full` in card mode, `footer` slot pinned with `orb:mt-auto`) for uniform card heights and aligned bottom actions.
  - Updated `OperationProgress`: deduplicates matching status/stage/duration text and adds `reserveProgress` to prevent height jumps.
  - Updated `AGENTS.md`, `ORBITUI.md`, `showcase/CollectionsDemo.tsx`, and added `tests/resourceLayoutLoading.test.tsx`.

# 0.15.0

- **Standard change**: `AppShell` now owns sidebar and mobile navigation structure via `normalizeAppNavigation`. Added declarative `settingsPath` (plus `settingsAccess`, `settingsLabel`, `settingsBadge`, `settingsKeywords`).
- Standard "Настройки" item is automatically placed in the fixed bottom sidebar block directly above the user profile and collapse button, excluded from main scrollable `<nav>` and mobile primary dock (moved into the mobile "Ещё" `BottomSheet`).
- Backward compatibility: legacy `id: "settings"` entries in `navigation` are automatically normalized without duplicates.
- Updated `AGENTS.md`, `ORBITUI.md`, showcase demos, and added unit tests in `tests/appShellSidebar.test.tsx`.

# 0.14.0

- **Standard change**: `AppearanceSettings` is now a complete standardized section: `SettingsCard` header with palette `IconTile` and description, `ThemeSelector` visual preview cards (`Светлая`, `Тёмная`, `Системная` with live active theme indicator), `AccentColorPicker` with live component preview, `SegmentedControl` for interface density (`Компактная`, `Обычная`, `Широкая`), and `SettingRow` controls with icons and descriptions for glass effects and animations.
- `ThemeSelector` and `AppearanceSettings` accept an optional `syncNote?: string | false` prop (`AppearanceSettings` defaults `syncNote` to `false`, so account sync copy is shown only when supported and passed by the host application).
- Updated `ORBITUI.md` with the `AppearanceSettings` contract and integration rules.

# 0.13.0

- **Standard change**: ServiceSwitcher is mandatory again in the working AppShell. `showServiceSwitcher` (added in 0.9.1, contradicting the M1.1 rule recorded under 0.1.x) is deprecated and ignored; remove it from applications. Earlier entries are historical and unchanged.
- Select shows the selected option icon in closed compact/inline/field controls; option rows and MultiSelect rows are at least 44 px on mobile, desktop density unchanged.
- `Wizard` now renders through `AdaptiveDialog` (Modal on desktop, BottomSheet on narrow screens). New `choice` steps, `useWizardNavigation()`; no `n/m` indicator for a single or choice step.
- New `ChoiceList`/`ChoiceItem` for compact scenario selection; `OptionCard` retained for compatibility.
- BottomSheet follows the visual viewport (software keyboard) and supports `footerLayout="row"`.
- Documentation and AGENTS.md now state one consistent standard.

# 0.12.0

- Standardize Select with compact/inline/field modes, explicit width, grouped/icon/description options, loading and accessible errors, token-based overlay and keyboard/focus behavior. Preserve legacy form contracts.
- Unify MultiSelect and inline ThemeSelector/appearance density controls; retain preview API.
- Rebuild DiagnosticsPage as desktop workspace/mobile BottomSheet with semantic filters, stable/deep selection, safe detail panel, bounded timeline and heading actions. Preserve standalone DiagnosticItem behavior.
- Add per-section SettingsPage layout, PageHeading back action and informational/interactive ResourceSummary; address components through SystemStatusPopover.
- Add component/browser regressions and standalone public API documentation.

# 0.11.3

Keep strict separate hosted macOS visual references, retain CI evidence, and show unknown for an empty diagnostic source. Public component APIs remain compatible.

# 0.11.2

Run visual CI on the macOS platform matching committed baselines, install both tested browser engines, and publish GitHub Releases only after the verification job succeeds. Runtime component API is unchanged.

# 0.11.1

Register Diagnostics as a reserved standard SettingsRegistry section (capabilities.diagnostics), preserving older host capabilities.

# 0.11.0

Universal resource collections and operation/version slots, system status popover, diagnostics page and persistent-step wizard. Existing InfrastructureCard and ServiceStatus APIs remain supported.

## 0.10.0 — 2026-12-12

- InfrastructureCard with explicit resource states, typed metrics/actions, stable layout and genuine optional CPU history.
- Bar Sparkline with fixed domains, null gaps, responsive rendering and stable SVG updates.
- Central bytes/percent/uptime/date formatting.
- Settings: remove local search and duplicate headers, compact back arrow, app-registered custom groups and GlobalSearch parameter indexing.
- Visual reference screenshots and state/theme/geometry regressions.

## 0.9.2 — 2026-12-12

- Remove duplicated visible labels from universal appearance and general settings while retaining accessible names.

## 0.9.1 — 2026-12-12

- AppShell: optional showServiceSwitcher=false hides unavailable service integration without local CSS; default remains compatible.

## 0.9.0 — 2026-12-12

- Central settings registry, Apple-style grouped navigation, direct section links and GlobalSearch entries.
- Standard appearance/general/session/Auth/notifications/system sections with capability-based visibility.
- Shared AppearanceSettings, IntegrationSettingsCard, SecretInput and section loading/error/dirty states.
- AccentColorPicker gains optional onSelect callback; existing API remains compatible.
- Fix nested dialog Escape routing in Chromium while preserving popup priority.
- Responsive settings showcase and regression coverage. No application-specific APIs or dependencies.

# Changelog

## [0.20.4] - 2026-12-16
### Fixed
- `orbitui audit`: самописная реализация SemVer заменена стандартной библиотекой `semver`; проверка дубликатов анализирует тело конкретной экспортируемой функции (устранены ложные срабатывания на чистые адаптеры).
- `AppShell`: заголовок верхней панели рендерится как `<span>`, чтобы `PageHeading` оставался единственным каноническим `<h1>` на странице.

## [0.20.3] - 2026-12-16
### Added
- `PageTabs`: стандартизированный компонент внутренней навигации по вкладкам (поддержка управляемого состояния, маршрутизации `href`, иконок, счётчиков, скрытия недоступных вкладок, горизонтальной прокрутки на мобильных устройствах и клавиатурной навигации).
- `PageHeading`: проп `headingLevel?: 1 | 2` для предотвращения дублирования `<h1>` внутри `AppShell`.

### Fixed
- `orbitui audit`: полноценный SemVer-парсер и проверка диапазонов (`^`, `~`, `>=`, `<=`, `||`, `x`, prerelease, чтение `package.json` напрямую из `file:*.tgz`).

## [0.20.2] - 2026-12-16
### Fixed
- `orbitui audit`:
  - контракт токенов извлекается из распространяемого `dist/styles.css` (работает из установленного npm/`.tgz` пакета без доступа к `src/`);
  - совпадение имени компонента без нативной HTML-подмены не считается подтверждённым дубликатом (классифицируется как предупреждение);
  - добавлена полная проверка SemVer-диапазонов (`^`, `~`, `>=`, точная версия) и контракта совместимости.

## [0.20.1] - 2026-12-16
### Fixed
- `PageContainer`: при `loading={true}` в области страницы отображается исключительно `PageLoader` (Fluid Shape); `heading`, `toolbar`, `children` и `error` скрыты до завершения загрузки.
- `orbitui audit`:
  - допустимые адаптеры/обёртки, импортирующие компонент из `@lybkov/orbitui`, не вызывают ложных ошибок дублирования;
  - проверка версий переведена на универсальный SemVer-контракт совместимости (учитываются `node_modules`, `package-lock.json` и `package.json`);
  - расширена детекция CSS-переопределений (переопределение токенов OrbitUI, классов `.orb-card`/`.orb-dock`/`.glass`/`modal-panel`, `orb:!important`, inline-стили);
  - проверка `orb:*` классов выполняется всегда, даже при наличии Tailwind CSS, а динамические выражения `orb:${...}` классифицируются как предупреждения.

## [0.20.0] - 2026-12-16
### Added
- Layout System: `Grid` (`uniform`, `bento`, `single`), `GridItem`, `Stack`, `Inline`.
- Page Structure: `PageSection`, расширены `PageContainer` (слот `heading`, `padded`, загрузка через `PageLoader`) и `PageHeading` (`breadcrumbs`, разделитель `divider`).
- Card System: `SectionCard`; `Card` получил `density` (`compact` / `normal` / `comfortable`), `radius="sm"` (`8px`) и дефолт `Elevated` (`12px`).
- `MetricCard`: поддержка `unit`, `secondaryMetrics`, `chartData` (Area Glass) и `loading`/`error`/`empty` в горизонтальном режиме.
- `ActionBar`: Elevated-панель действий с `FilterPanel`, `ViewModeSwitcher`, массовыми операциями, overflow-меню, `ConfirmDialog` и `sticky`.
- Typography System: `Heading`, `Text`, `Caption`, `Mono`.
- Design Tokens: типизированный TS-контракт `ORBIT_TOKENS` (`src/tokens/index.ts`), токены `--control-radius: 8px`, `--card-radius: 12px`, `--modal-radius: 24px`, тени `--shadow-none/subtle/elevated/floating`, плотность `comfortable`.
- Integration Standard CLI: `orbitui audit` (`bin/orbitui.mjs`).
- Документация: `INTEGRATION_GUIDE.md`, `DESIGN_STANDARD.md`, `DESIGN_TOKENS.md`, `COMPONENTS.md`, `MIGRATION.md` и раздел `StandardsDemo` в `showcase/`.

### Changed
- `BentoGrid` и `BentoCell` переведены на единую систему `Grid`/`GridItem` с плотностным отступом `--gap` (`16px` в `normal`).
- `Button` и `Input` переведены на `--control-radius` (`8px`).
- `Normal` плотность: `--pad: 16px`, `--gap: 16px`, `--input-h: 40px`.

## [0.8.0] - 2026-12-11 (M1.7)

### Added
- **`ActionMenu` (Compact Actions)**:
  - Универсальное контекстное меню на материале Elevated Glass (`.orb-popover`, ширина `280 px`, скругление `20 px`, отступы `12 px`, интервал `8 px`, скругление кнопок `12 px`) на Desktop/Tablet и внутри `BottomSheet` на Mobile.
  - Поддержка 5 необязательных групп: `header` (иконка, заголовок, подпись), `quickActions` (горизонтальные равноширинные кнопки с иконкой `20 px` и подписью `12 px`), `actions` (текстовые пункты с иконкой `16 px`), `controls` (кнопки `40 × 40 px` с `Tooltip` и `aria-pressed`), `dangerActions` (семантика `--danger` и встроенная поддержка `ConfirmDialog` через `confirm`).
  - Автоматическое скрытие пустых групп и отображение разделителей только между фактически присутствующими группами.
  - Поддержка состояний `active`, `disabled`, `loading` (блокировка повторного запуска и `InlineLoader`), клавиатурной навигации (`Tab`, `ArrowUp`/`ArrowDown`, `Home`/`End`, `Escape`), `ScrollArea` и `OverlayLayerContext`.
- **Showcase и документация**: добавлены примеры `ActionMenu` (полная композиция, без заголовка, без быстрых действий, активные/отключённые/загрузочные состояния, опасные действия с `ConfirmDialog`) и раздел спецификации в `ORBITUI.md`.

## [0.7.4] - 2026-12-11 (M1.6.3)

### Fixed
- **Area Glass (`ChartFrame`, `AreaChart`)**: переведён на `CanvasRenderer` (`devicePixelRatio`, `tooltip.confine: true`) для устранения обрывов линии и артефактов градиента/clipPath в WebKit и мобильном Safari; `BarChart` и `DonutChart` сохранили `SVGRenderer`.
- **Жизненный цикл графиков (`useEChartsInstance`, `ChartFrame`, `DonutChart`)**:
  - Заменено `notMerge: true` на инкрементальное обновление `notMerge: false` со стабильными `id` серий/осей и точечным `replaceMerge` только при изменении состава серий/графики.
  - Устранена инициализация по `fallbackHeight` при `clientHeight === 0`; добавлено ожидание положительных фактических размеров без уничтожения существующего экземпляра при временном скрытии.
  - Унифицировано измерение контейнера (`clientWidth`/`clientHeight`), события `ResizeObserver` объединяются через `requestAnimationFrame` с отменой при размонтировании, без лишнего `setOption` и `resize` при неизменных размерах.
  - Дополнены сигнатуры `ChartFrame` и `DonutChart` (`animations`, `accentColor`, `height`, `status`, раскладка подписей).
- **Позиционирование подписей (`computeAreaPointLabels`)**: учёт всей горизонтальной линии лимита (`targetLine`), зазор `>= 8 px`, 4-шаговый каскад (смещение -> под точкой -> альтернативное выравнивание -> скрытие).
- **Адаптивность `MetricProgressCard`**: адаптивный размер основного показателя (`28px` / `sm:36px`) и `min-w-0` для узких мобильных карточек.

## [0.7.3] - 2026-12-11 (M1.6.2)

### Fixed
- **Стабилизация жизненного цикла графиков (`useEChartsInstance`, `AreaChart`, `ChartFrame`, `DonutChart`)**:
  - Устранён повторный вызов `dispose()` + `echarts.init()` при обновлении данных, `targetLine`, темы или акцентного цвета: экземпляр ECharts сохраняется на протяжении всего жизненного цикла компонента и обновляется через `setOption(..., { notMerge: true })`.
  - Добавлено сравнение сигнатуры данных, параметров и размеров перед `setOption` — исключены лишние перерисовки при неизменных данных.
  - Отключена повторная анимация при фоновых обновлениях; сохраняется предыдущий график при `loading={true}` и непустой серии.
  - Добавлены защита от инициализации при нулевых размерах контейнера (`0×0`), дедупликация `ResizeObserver` и восстановление по `visibilitychange`.
  - В `ORBITUI.md` зафиксированы обязательные правила жизненного цикла всех графических компонентов.

## [0.7.2] - 2026-12-11 (M1.6.1 F04)

### Fixed
- **Area Glass (`ChartFrame`, `computeAreaGridLayout`, `computeAreaPointLabels`)**: устранено наложение числовых подписей точек на вертикальную ось, границы области построения, другие подписи и подпись `targetLine` (`paddingX` `12–14 px`, `align: "left"|"center"|"right"`, перенос `top -> bottom`, адаптивное скрытие конфликтующих подписей).

## [0.7.1] - 2026-12-11 (M1.6)

### Added
- **MetricCard / MetricProgressCard (`href?`)**: поддержка опциональной ссылки `href` в заголовке карточки с навигацией через `useOptionalOrbitNavigate`.

## [0.7.0] - 2026-12-11 (M1.6)

### Added & Changed
- **Area Glass (`AreaChart`, `ChartFrame`)**: плавная монотонная линия (`3 px`, `--accent`), круглые маркеры (`8 px`), вертикальный градиент `34% -> 0%`, адаптивные подписи и высота (`168 px` Mobile / `204 px` Desktop), округлённая шкала (`computeAreaScaleMax`), Elevated Glass tooltip, состояния `loading`/`error`/`empty`/`1..2+` точек.
- **Metric Progress (`MetricCard variant="metric-progress"`, `MetricProgressCard`)**: 3-зонная композиция (`Header + IconTile`, крупный показатель `36 px` + подпись сразу под заголовком, нижняя функциональная зона `Action` или `Progress` у нижней границы), поддержка `loading`/`error`/`empty`.
- **F01 (`errorPageHtml.ts`)**: `error-page-template.html` теперь полностью инкапсулирует HTML-разметку, условные секции (`RETRY_AFTER`, `ACTIONS`, `PRIMARY`, `SECONDARY`, `REQUEST_ID`) и `data-tone` CSS без необходимости формировать HTML/CSS-токены на стороне сервера-потребителя.

## [0.6.0] - 2026-12-11 (M1.5)

### Added & Fixed
- **Bento (`BentoCard`, `BentoMetric`, `BentoProgress`)**: добавлено `orb:h-full` и вертикальное выравнивание содержимого (`orb:mt-auto` / `orb:justify-between`), благодаря чему карточки в одном ряду `BentoGrid` имеют одинаковую высоту без лишнего пустого пространства.
- **`ErrorPage` HTML-шаблон**: добавлены `renderErrorPageTemplate()` и экспорт `@lybkov/orbitui/error-page-template.html` как единый источник разметки и стилей для серверных приложений без запуска Node.js на каждый запрос.
- **`ORBITUI.md`**: зафиксированы правила растягивания карточек Bento, использования шаблона `error-page-template.html` и запрет дублирования дизайна ErrorPage.

## [0.5.0] - 2026-12-11 (M1.4)

### Added & Changed
- **Elevated Glass (`.orb-popover`, `.orb-tooltip`)**: единый материал для немодальных всплывающих компонентов (`ServiceSwitcher`, `DropdownMenu`, `Popover`, `Select`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `TimePicker`, `ProfileMenu`), с токенами `--elevated-bg` (`rgba(250, 251, 253, 0.96)` в светлой и `rgba(35, 42, 54, 0.96)` в тёмной теме), `backdrop-filter: blur(24px) saturate(140%)`, границей `1px`, двойной тенью (основная + контактная) и непрозрачным fallback при `data-glass="off"` / `prefers-reduced-transparency: reduce`. Для `Tooltip` добавлен компактный вариант `.orb-tooltip` (`--tooltip-shadow`).
- **`ORBITUI.md`**: добавлена полная спецификация Elevated Glass и закреплено обязательное правило сохранения состояния интерфейса при переключении вкладок, фоновой проверке авторизации, обновлении данных и переподключении SSE.

## [0.4.0] - 2026-12-11 (M1.3)

### Added
- **`ErrorPage`**: универсальный полноэкранный компонент ошибок (`400`, `401`, `403`, `404`, `429`, `500`, `502`, `503`, `504`, `"offline"`, `"unknown"`), поддержка `retryAfter`, `requestId`, `technicalCode`, `FluidLoader` на кнопке повтора и экспорт `ERROR_PAGE_VARIANTS`.
- **Автономный HTML-вариант `ErrorPage`**: `renderErrorPageHtml(options)`, `escapeHtml` и статический артефакт `@lybkov/orbitui/error-page.html` без React, внешнего JS и CDN (CSP-safe, адаптивный, light/dark `prefers-color-scheme`).

### Fixed
- **F01 (`ScrollArea`)**: `scrollbarGutter` по умолчанию включён (`"stable"`) для `orientation="vertical"` и `"both"`, исключая смещение ширины содержимого при динамическом появлении переполнения; поддерживается явное отключение `scrollbarGutter={false}`.
- **F02 (`OverlayLayerContext` и `Modal`/`BottomSheet`)**: динамическое вычисление `depth`, `scrimZ`, `dialogZ`, `popupZ` для произвольной глубины вложенности, распространение контекста на `header`, `body` и `footer`, учёт открытых дочерних модальных слоёв при обработке `Escape` и `PointerDownOutside`.
- **F03 (`geometry.spec.ts`)**: строгая проверка всех 4 координат (`left`, `top`, `width`, `height`), `scrollY`, обязательного наличия элементов оболочки, 3 уровней вложенности `Modal`, popup в `footer` и динамического переполнения `ScrollArea`.
- **F04 (`Firefox`)**: добавлена конфигурация `firefox-desktop` для Linux/CI (`PLAYWRIGHT_FIREFOX=1` или GitHub Actions) и подтверждено прохождение `showcase.spec.ts` и `geometry.spec.ts` в Firefox 159.0 через Docker.

## [0.3.0] - 2026-12-11 (M1.2)

### Added
- **`ScrollArea`**: новый публичный компонент прокрутки (`orientation`, `maxHeight`, `maxWidth`, `scrollbarGutter`, `ref`) и унифицированный дизайн скроллбаров OrbitUI (5 px внутри компонентов, 6 px для основной полосы страницы, прозрачная дорожка, нейтральный полупрозрачный ползунок, переход 150 мс, поддержка светлой/тёмной тем, Firefox `scrollbar-width: thin` и `prefers-reduced-motion`).
- **`OverlayLayerContext`**: согласованный механизм управления `z-index` и контейнером портала для вложенных всплывающих компонентов внутри `Modal` и `BottomSheet`.

### Fixed
- **Стабильность геометрии при открытии модальных окон**: `useScrollLock` переведён на `useLayoutEffect`, а двойная компенсация ширины scrollbar со стороны `react-remove-scroll` (`body[data-scroll-locked]`) отключена при активном `html[data-orbit-scroll-locked="true"]`.
- **Вложенные всплывающие компоненты (`Select`, `Popover`, `DropdownMenu`, `Tooltip`)**: порталятся в dedicated `portalContainer` внутри `DialogPrimitive.Content` с `zIndex >= dialogZ + 10`, корректно отображаются поверх `Modal` / `BottomSheet`, не обрезаются, не закрывают родительское окно при выборе/Escape и сохраняют фокус.
- **Единый скроллбар `.orb-scrollbar`**: применён к `ServiceSwitcher`, `GlobalSearch`, `DropdownMenuContent`, `SelectPrimitive.Viewport`, `HistoryCard`, `FileManager` и `TabsList`.

## [0.2.3] - 2026-12-11 (M1.1)

### Fixed
- **`DropdownMenuContent`**: добавлено ограничение высоты `orb:max-h-[var(--radix-dropdown-menu-content-available-height)] orb:overflow-y-auto`, чтобы длинные меню не выходили за пределы низких вьюпортов.
- **`BentoQuickActions`, `PageToolbar`, `MetricCard`, `ServiceStatus`**: дооформлен префикс `orb:` для оставшихся динамических и карточных CSS-классов.

## [0.2.2] - 2026-12-11 (M1.1)

### Fixed
- **`AuthScreen`**: на основной кнопке входа явно заданы семантические токены `--button-primary-bg` и `--button-primary-text` в `style`, что гарантирует контраст и совместимость со строгими проверками токенов.

## [0.2.1] - 2026-12-11 (M1.1)

### Fixed & Changed
- **Изоляция CSS (`prefix(orb)`)**: все Tailwind-утилиты внутри `@lybkov/orbitui/styles.css` изолированы префиксом `orb:`, что устраняет конфликты с Tailwind CSS потребителя и необходимость `@source` в проектах-потребителях.
- **Кнопка `danger` / `destructive`**: переведена на семантический токен `--button-danger-text` (`var(--on-accent)`) вместо захардкоженных классов.
- **`AppShell` & `Bento`**: исправлены ID пунктов смены темы (`theme:light` / `theme:dark` / `theme:system`) в `GlobalSearch`, добавлен `TooltipProvider` в `AppShell` для автономного использования и контекст SPA-навигации `OrbitNavigationContext` для внутренних `href` в Bento-карточках.
- **`Button`**: `<InlineLoader />` при `loading` скрыт от screen readers (`aria-hidden="true"`), чтобы сохранять доступное имя кнопки.
- **`PageToolbar`**: `measureGroupNode` сохраняется в DOM и в ветке `pairPrimaryWithStart`, устраняя осцилляцию и overflow на узких вьюпортах (`430px`).

## [0.1.1] - 2026-12-11

### Fixed
- Устранено сжатие и сдвиг фонового интерфейса при открытии всплывающих окон (`Modal`, `BottomSheet`, `ConfirmDialog`, `GlobalSearch`, `DropdownMenu`, `ServiceSwitcher`).
- Добавлен единый менеджер блокировки прокрутки с подсчётом ссылок (`src/lib/scrollLock.ts`: `acquireScrollLock`, `releaseScrollLock`, `useScrollLock`) для корректной поддержки вложенных окон и сохранения `window.scrollY`.
- В `src/styles/globals.css` добавлен `scrollbar-gutter: stable` на `html`, `overflow-x: clip` вместо `overflow-x: hidden`, и нейтрализовано добавление `margin-right`/`padding-right`/`overflow: hidden` на `body[data-scroll-locked]` со стороны `react-remove-scroll-bar`.
- `DropdownMenu` переведён в немодальный режим (`modal={false}`) по умолчанию.
- В `SegmentedControl` добавлен `max-w-full overflow-x-auto` для предотвращения горизонтального переполнения на мобильных экранах.

## [0.1.0] - 2026-12-11 (M1 + M1.1 + M1.2 + M1.3)

### Fixed (M1.3)
- `GlobalSearch`: исправлено оформление мобильного оверлея (`z-[var(--z-dialog)]`, `bg-[var(--bg)]`, `text-[var(--text)]`) и добавлен браузерный регрессионный тест тёмной темы.
- `AppShell` + `PageLoader`: основной контейнер Workspace переведён на `flex-1 flex flex-col`, чтобы `PageLoader` центрировался непосредственно в области Workspace.
- `InlineQuickEntry`: хранение `operationId` неудачных быстрых операций переведено на `Map<string, string>`, что сохраняет независимые идентификаторы для нескольких пресетов при повторе.
- Проверено выделение активного пункта Sidebar и контрастность интерактивных элементов в светлой и тёмной темах.

### Added (M1.2)
- Реализован единый стандарт загрузки **Fluid Shape**: `FluidLoader` (16, 24, 32, 44, 64 px), `InlineLoader`, `PageLoader`, `AppLoader` и `PageSkeleton` (`bento`, `cards`, `table`, `list`, `form`).
- В `showcase/App.tsx` добавлен раздел «Загрузка» (`/loading`) с интерактивными примерами всех состояний загрузки и переходов `loading / success / empty / error`.
- Добавлен запуск Playwright в `.github/workflows/ci.yml` и тесты `tests/m12.test.tsx`.

### Changed (M1.2)
- Унифицированы индикаторы загрузки в `Button`, `AuthScreen`, `Spinner`, `GlobalSearch`, `ThemeSelector` и `AccentColorPicker` на базе `FluidLoader` / `InlineLoader`.
- Исправлен `InlineQuickEntry`: быстрые кнопки отправляют значение напрямую без изменения ручного ввода, добавлено состояние ошибки, блокировка повторной отправки и сохранение `operationId` при повторе.
- Исправлен `OTPInput`: независимые позиции символов, отсутствие смещения цифр при удалении в середине кода, поддержка `Backspace`, `Delete`, стрелок, `Home`/`End` и вставки из буфера обмена.

### Added
- Инициализирован самостоятельный пакет `@lybkov/orbitui` (ESM + TypeScript declarations + precompiled `styles.css`).
- Перенесены дизайн-токены (`tokens.css`), материалы (`materials.css`), глобальные стили (`globals.css`), система тем (`ThemeProvider`) и WCAG-контрастные акцентные цвета (`accent.ts`).
- Создан корневой провайдер `OrbitProvider` (React Query, ThemeProvider, TooltipProvider, ToastProvider).
- Выделена и адаптирована роутер-независимая оболочка `AppShell` (Header, плавающий Sidebar, Mobile TopBar + Dock + BottomSheet «Ещё»).
- Перенесён `ServiceSwitcher` с реальным API `https://my.lybkov.ru/api/v1/public/services/menu`, кэшированием в `localStorage`, валидацией URL (`ipaddr.js`) и безопасным рендерингом SVG без `dangerouslySetInnerHTML`.
- Перенесён `GlobalSearchProvider` с поддержкой статических записей, асинхронных `SearchProvider`, горячей клавиши `Cmd+K`/`Ctrl+K` и недавних запросов.
- Создан `AuthScreen` со всеми состояниями (`idle`, `loading`, `error`, `session_expired`, `access_denied`, `offline`).
- Перенесены все Bento-компоненты и добавлены `MetricCard`, `BentoTracker`, `InlineQuickEntry`.
- Добавлены недостающие компоненты форм (`NumberInput`, `OTPInput`, `MultiSelect`, `TimePicker`, `FileUpload`), карточек (`EntityCard`, `ResourceCard`, `IntegrationCard`, `LimitCard`), данных (`DataTable`, `Timeline`), графиков (`DonutChart`, `Sparkline`), специализированные компоненты (`KanbanBoard`, `FileManager`, `LogViewer`), а также `Tabs`, `Alert`, `Spinner`, `Avatar`, `Divider`, `NotificationCard`, `SortableList`.
- Добавлены GitHub Actions CI (`.github/workflows/ci.yml`) и Playwright E2E-тесты (`tests/e2e/showcase.spec.ts`).

### Changed (M1.1)
- Из `ThemeProvider` удалены предметные типы и состояния My (`DashboardLayoutData`, `EventsViewMode`, `ServicesViewMode`).
- В `AppShell` удалены параметры `showSearch` и `showServiceSwitcher` — `GlobalSearch` и `ServiceSwitcher` теперь являются обязательными элементами оболочки.
- В `README.md` и `ORBITUI.md` добавлена рекомендация установки с фиксацией версии (`github:lybkov/orbitui#v0.1.0`).
- Исправлена вложенность `<button>` в `MultiSelect`.
