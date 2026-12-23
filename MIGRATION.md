# MIGRATION.md — Обновление приложений до OrbitUI 0.20.0

1. Обновите `@lybkov/orbitui` до `^0.20.0`.
2. Удалите локальные файлы токенов (`tokens.css`, `design-system.css`) и все ссылки на устаревшие переменные (`--space-*`, `--radius-*`, `--text-secondary`, `--text-tertiary`, `--surface-*`).
3. Замените локальные обёртки (`components/ui/*`, локальные `DataTable`, `Select`, `Card`, `Button`) на прямые импорты из `@lybkov/orbitui`.
4. Замените ручные `style={{ display: "grid" | "flex" }}` на `Grid`, `Stack`, `Inline`.
5. Оберните страницы в `PageContainer` + `PageHeading` + `PageSection`, а панели действий — в `ActionBar`.
6. Замените ручные карточки метрик на `MetricCard` (Horizontal) и `SectionCard`.
7. Запустите `npx orbitui audit --dir .` и убедитесь, что подтверждённых нарушений `0`.

## 0.25.0

Profile theme actions and the separate profile-edit row are removed intentionally. Keep Appearance settings; pass profileUrl/avatarUrl/onLogout (legacy onEditProfile still works). Use DiagnosticRecord.fields for readable structured details and raw details for collapsible technical data. Mobile details are sequential, with Back. navigationPath optionally scopes system routes to Settings while preserving activePath/deep links. No application-local Sidebar/menu/diagnostics copies are needed.

## 0.26.0

- Remove `favoriteNavIds` and `onToggleFavorite` props from `AppShell` (navigation favorites were removed completely).
- Expanded Sidebar items no longer display redundant tooltips; tooltips remain active when Sidebar is collapsed.
- `IdentityDesigner` accepts optional `appName` and backward-compatible `IconComposition` fields (`gradient_cx`, `gradient_cy`, `font_weight`, `preset`). Use `createDefaultEcosystemIcon` and `applyIconPreset` for standardized ecosystem icons.

## 0.31.0 (UI-01)

- `AppShell` no longer renders a top global utility bar (`headerActions` is deprecated and ignored).
- `ServiceSwitcher` no longer performs direct `fetch` requests or exports `DEFAULT_SERVICE_MENU_API_URL`. `apiUrl` and `serviceSwitcherUrl` are deprecated and ignored.
- Pass `serviceSwitcherItems`, `serviceSwitcherLoading`, `serviceSwitcherError`, `onRefreshServices`, and `currentServiceUrl` to `AppShell` (or `items`, `isLoading`, `isError`, `onRefresh`, `currentServiceUrl` to `ServiceSwitcher`) from Foundation (Deploy public menu source).
- `serviceStatus` passed to `AppShell` is now integrated into the `UserProfile` avatar and `ProfileMenu` (with problem count and `onDiagnostics` action), and `GlobalSearch` is rendered in the bottom section of `Sidebar`.
