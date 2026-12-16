# DESIGN_TOKENS.md — Контракт дизайн-токенов OrbitUI 0.20.0

## TypeScript-контракт

```ts
import { ORBIT_TOKENS, ORBIT_CSS_VARS, ORBIT_SPACING, ORBIT_RADII, ORBIT_TYPOGRAPHY } from "@lybkov/orbitui";
```

## CSS-переменные

- **Отступы (`--s1`..`--s12`):** `4, 8, 12, 16, 20, 24, 32, 40, 48 px`
- **Плотность (`[data-density]`):**
  - `compact`: `--pad: 12px`, `--gap: 12px`, `--section-gap: 16px`, `--button-h: 32px`, `--input-h: 36px`
  - `normal` (по умолчанию): `--pad: 16px`, `--gap: 16px`, `--section-gap: 24px`, `--button-h: 40px`, `--input-h: 40px`
  - `comfortable` (и алиас `wide`): `--pad: 24px`, `--gap: 24px`, `--section-gap: 32px`, `--button-h: 48px`, `--input-h: 48px`
- **Внешние отступы страниц:** `--page-padding-inline` / `--page-padding-top` (`24 px` desktop, `16 px` tablet/mobile)
- **Скругления:** `--r-xs: 4px`, `--r-sm: 8px`, `--r-md: 12px`, `--r-lg: 16px`, `--r-xl: 20px`, `--r-panel: 24px`, `--r-hero: 32px`, `--r-pill: 9999px`
  - `--control-radius: 8px` (кнопки и поля ввода)
  - `--card-radius: 12px` (карточки)
  - `--modal-radius: 24px` (модальные окна)
- **Тени:** `--shadow-none`, `--shadow-subtle`, `--shadow-elevated`, `--shadow-floating`
- **Размеры иконок:** `--icon-sm: 16px`, `--icon-md: 20px`, `--icon-lg: 24px`
- **Семантические цвета:** `--primary`, `--accent`, `--accent-ink`, `--accent-solid`, `--accent-soft`, `--success`, `--warning`, `--danger`, `--info`, `--neutral`
