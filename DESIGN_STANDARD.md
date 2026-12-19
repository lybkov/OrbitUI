# DESIGN_STANDARD.md — Утверждённый стандарт OrbitUI 0.20.0

| Модуль | Стандарт | Ключевые параметры |
|---|---|---|
| Layout System | Grid | Режимы `uniform`, `bento`, `single`; `Stack` и `Inline`; gap карточек `16 px`, секций `24 px` |
| Page Structure | Classic | `PageContainer`, `PageHeading` (с разделителем), `PageSection`; внешние отступы `24 px` desktop / `16 px` tablet & mobile; загрузка через `PageLoader` |
| Card System | Elevated | `Card` и `SectionCard`; скругление `12 px`; плотность `Compact` (`12 px`), `Normal` (`16 px`, по умолчанию), `Comfortable` (`24 px`) |
| MetricCard | Horizontal | Elevated Card, горизонтальный заголовок + иконка, `28 px / 600` tabular-nums, `unit`, `delta`, `secondaryMetrics`, `chartData` (Area Glass) |
| ActionBar | Elevated | `8 px` между элементами; `FilterPanel`, `ViewModeSwitcher` (Grid/List), массовые операции, overflow-меню, подтверждение опасных действий, `sticky`; без локального поиска |
| Typography | Classic | `Heading` (`28/20/16 px`, `600`), `Text` (`14 px`, `400`), `Caption` (`12 px`, `400`), `Metric` (`28 px`, `600`), `Mono` (`13 px`, `400`), WCAG AA |
| Design Tokens | Normal | Единый контракт CSS-переменных и TS-констант `ORBIT_TOKENS` |
| Integration | Обязательный | Единый источник дизайна; контроль через `orbitui audit` |

### Overlay standard R18.1

Liquid Glass, 16px radius, 6px anchor offset, 180ms side-aware animation, no arrows. All surfaces use --overlay-* tokens, reduced motion/transparency and opaque fallback. Dialog/search layers use overlayLayer; positioning remains centered/bottom/anchored as appropriate.
