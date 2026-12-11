# Отчёт по этапу M1.3 — OrbitUI (`@lybkov/orbitui`)

## 1. Исправления замечаний M1.2

1. **Фон `GlobalSearch` в тёмной теме**:
   - В `src/components/GlobalSearch.tsx` исправлен мобильный оверлей (`z-[var(--z-dialog)]`, `bg-[var(--bg)]`, `text-[var(--text)]`), десктопная панель использует тематические токены `--modal-bg` (`rgba(41, 44, 52, 0.88)`) / `--modal-fallback` (`#292c34`).
2. **Выделение активного пункта Sidebar в обеих темах**:
   - Проверено в светлой (`--accent-soft: #d6e5ff`, `--accent-ink: #0756bf`) и тёмной (`--accent-soft: #263b5c`, `--accent-ink: #8ab6ff`) темах.
3. **Контрастность интерактивных элементов в тёмной теме**:
   - Подтверждены контрастные токены `--button-primary-bg` / `--on-accent`, `--raised` / `--text`, `--input` / `--muted`, `--accent-soft` / `--accent-ink` (все >= 4.5:1 WCAG AA).
4. **Центрирование `PageLoader` в Workspace**:
   - В `src/components/AppShell.tsx` `<main>` и внутренний контейнер Workspace переведены на `flex-1 flex flex-col`, благодаря чему `PageLoader` центрируется по вертикали и горизонтали непосредственно внутри рабочей области.
5. **Сохранение `operationId` неудачных быстрых операций `InlineQuickEntry`**:
   - В `src/components/InlineQuickEntry.tsx` `failedPresetOpRef` заменён на `Map<string, string>`, сохраняющий независимые идентификаторы для каждого неуспешного пресета до его успешной отправки.
6. **Браузерный регрессионный тест `GlobalSearch` в тёмной теме**:
   - В `tests/e2e/showcase.spec.ts` добавлена проверка тёмной темы `GlobalSearch` (тёмный фон, светлый текст) и активного пункта Sidebar в `chromium-desktop` и `chromium-mobile`.

## 2. Результаты проверок

- `npm run build` — успешно (`dist/index.js`, `dist/styles.css`, `dist/*.d.ts`).
- `npm run typecheck` — 0 ошибок.
- `npm run test:ci` — 3 файла (`orbitui.test.tsx`, `components.test.tsx`, `m12.test.tsx`), **24/24 тестов пройдены**.
- `npm run build:showcase` — успешно.
- `npm run test:e2e` — **2/2 Playwright-сценария пройдены** (`chromium-mobile`, `chromium-desktop`).
