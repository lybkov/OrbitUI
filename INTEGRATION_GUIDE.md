# INTEGRATION_GUIDE.md — Подключение `@lybkov/orbitui`

## 1. Установка

```bash
npm install @lybkov/orbitui@^0.20.0
```

## 2. Базовое подключение

1. Импортировать `@lybkov/orbitui/styles.css` один раз в точке входа (`main.tsx`).
2. Не подключать локальный `tokens.css` или сторонний Tailwind поверх стилей OrbitUI.
3. Обернуть приложение в `<OrbitProvider>` и `<AppBootstrap>`.
4. Использовать `<AppShell>` для навигации, `GlobalSearch` и `ServiceSwitcher`.
5. Для страниц использовать `PageContainer`, `PageHeading`, `PageSection`, `ActionBar`, `Grid`/`Stack`/`Inline`, `SectionCard`, `MetricCard`, `Heading`/`Text`/`Caption`/`Mono`.

## 3. Проверка интеграции

```bash
npx orbitui audit --dir .
```

Целевой результат: `0` подтверждённых нарушений (неопределённые CSS-переменные, устаревшие токены, несуществующие классы `orb:*`, дублирование штатных компонентов, несогласованные переопределения, неиспользуемые заглушки, несовместимые версии).
