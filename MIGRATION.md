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
