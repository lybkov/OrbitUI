# MIGRATION.md — Обновление приложений до OrbitUI 0.20.0

1. Обновите `@lybkov/orbitui` до `^0.20.0`.
2. Удалите локальные файлы токенов (`tokens.css`, `design-system.css`) и все ссылки на устаревшие переменные (`--space-*`, `--radius-*`, `--text-secondary`, `--text-tertiary`, `--surface-*`).
3. Замените локальные обёртки (`components/ui/*`, локальные `DataTable`, `Select`, `Card`, `Button`) на прямые импорты из `@lybkov/orbitui`.
4. Замените ручные `style={{ display: "grid" | "flex" }}` на `Grid`, `Stack`, `Inline`.
5. Оберните страницы в `PageContainer` + `PageHeading` + `PageSection`, а панели действий — в `ActionBar`.
6. Замените ручные карточки метрик на `MetricCard` (Horizontal) и `SectionCard`.
7. Запустите `npx orbitui audit --dir .` и убедитесь, что подтверждённых нарушений `0`.
