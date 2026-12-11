# Отчёт — исправление геометрии интерфейса OrbitUI (`v0.1.1`)

## 1. Причина дефекта

1. **Мутация `document.body` библиотекой `react-remove-scroll-bar`**: Radix `Dialog` (`Modal`, `BottomSheet`, `ConfirmDialog`, `GlobalSearch`), `DropdownMenu` и `Select` при `modal={true}` инжектировали стиль `body[data-scroll-locked] { overflow: hidden !important; margin-right: <scrollbarWidth>px !important; }`. Из-за этого `body` и Workspace (`<main>`) сжимались на ширину полосы прокрутки, тогда как фиксированные `Header` и `MobileBottomNav` оставались на прежней ширине.
2. **Потеря позиции `sticky` на мобильном Header**: `overflow: hidden !important` на `body` превращал `body` в scroll-контейнер с `scrollTop = 0`, из-за чего `sticky top-0` мобильного Header прыгал на величину `window.scrollY`.
3. **Отсутствие `scrollbar-gutter: stable` и использование `overflow-x: hidden` на `html, body`**: при блокировке прокрутки без резервирования полосы прокрутки менялась ширина viewport.
4. **Немодальные меню и вложенные окна**: `DropdownMenu` по умолчанию работал с `modal={true}`, а `GlobalSearch` на мобильных использовал отдельную блокировку `document.body.style.overflow = "hidden"`.

## 2. Реализованные исправления

- **`src/lib/scrollLock.ts`**: единый reference-counted менеджер блокировки прокрутки (`acquireScrollLock`, `releaseScrollLock`, `useScrollLock`, `getScrollLockCount`). Блокирует прокрутку только на `document.documentElement`, не допускает повторной компенсации во вложенных окнах, сохраняет и восстанавливает `window.scrollY` после закрытия последнего окна.
- **`src/styles/globals.css`**: добавлен `scrollbar-gutter: stable` на `html`, `overflow-x: clip` на `html, body` и правило `@layer overrides { html body[data-scroll-locked] { margin: 0 !important; padding: 0 !important; overflow: visible !important; } }`.
- **`src/components/Modal.tsx` и `src/components/GlobalSearch.tsx`**: подключён единый `useScrollLock(open)`.
- **`src/components/DropdownMenu.tsx`**: установлено `modal = false` по умолчанию.
- **`src/components/SegmentedControl.tsx`**: добавлен `max-w-full overflow-x-auto` для стабильной мобильной геометрии.
- **Документация**: в `ORBITUI.md` зафиксировано обязательное правило неизменности геометрии фонового интерфейса (`0 px`), обновлены `CHANGELOG.md` и версия пакета `0.1.1`.

## 3. Результаты тестирования

- `npm run build` — успешно (`dist/index.js`, `dist/styles.css`, `dist/*.d.ts`).
- `npm run typecheck` — 0 ошибок.
- `npm run test:ci` — 4 файла (`orbitui.test.tsx`, `components.test.tsx`, `m12.test.tsx`, `scrollLock.test.ts`), **25/25 тестов пройдены**.
- `npm run build:showcase` — успешно.
- `npm run test:e2e` (`tests/e2e/showcase.spec.ts` + `tests/e2e/geometry.spec.ts`) — **8/8 сценариев пройдены** (`chromium-desktop`, `chromium-tablet`, `chromium-mobile`, `webkit-desktop`): подтверждён сдвиг `<= 0.5 px` (`0 px`) для `Header`, `Sidebar`, `Workspace`, `Mobile Dock` и контента при открытии/закрытии `Popover`, `DropdownMenu`, `ServiceSwitcher`, `Modal`, вложенного `ConfirmDialog`, `BottomSheet` и `GlobalSearch` (со скроллом, без скролла, в светлой и тёмной темах).

## 4. Версия и публикация

- **Новая версия**: `0.1.1`
- **Git-тег**: `v0.1.1`
