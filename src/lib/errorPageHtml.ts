export type ErrorPageCode =
  | 400
  | 401
  | 403
  | 404
  | 429
  | 500
  | 502
  | 503
  | 504
  | "offline"
  | "unknown";

export interface ErrorPageVariantSpec {
  code: ErrorPageCode;
  title: string;
  description: string;
  defaultActionLabel: string;
  tone: "neutral" | "warning" | "danger";
  retryable: boolean;
}

export const ERROR_PAGE_VARIANTS: Record<ErrorPageCode, ErrorPageVariantSpec> = {
  400: {
    code: 400,
    title: "Некорректный запрос",
    description: "Запрос содержит некорректные или устаревшие параметры.",
    defaultActionLabel: "Вернуться назад",
    tone: "warning",
    retryable: false,
  },
  401: {
    code: 401,
    title: "Сессия завершена",
    description: "Для продолжения работы необходимо выполнить повторный вход.",
    defaultActionLabel: "Войти",
    tone: "warning",
    retryable: false,
  },
  403: {
    code: 403,
    title: "Доступ ограничен",
    description: "У текущей учётной записи недостаточно прав для просмотра этой страницы.",
    defaultActionLabel: "На главную",
    tone: "danger",
    retryable: false,
  },
  404: {
    code: 404,
    title: "Страница не найдена",
    description: "Запрошенный адрес не существует или был перемещён.",
    defaultActionLabel: "На главную",
    tone: "neutral",
    retryable: false,
  },
  429: {
    code: 429,
    title: "Слишком много запросов",
    description: "Превышен лимит обращений. Подождите немного перед повторной попыткой.",
    defaultActionLabel: "Повторить попытку",
    tone: "warning",
    retryable: true,
  },
  500: {
    code: 500,
    title: "Внутренняя ошибка",
    description: "При обработке запроса произошёл сбой на сервере.",
    defaultActionLabel: "Повторить попытку",
    tone: "danger",
    retryable: true,
  },
  502: {
    code: 502,
    title: "Сервис временно недоступен",
    description: "Не удалось получить корректный ответ от вышестоящего сервиса.",
    defaultActionLabel: "Повторить попытку",
    tone: "danger",
    retryable: true,
  },
  503: {
    code: 503,
    title: "Сервис временно недоступен",
    description: "Сервис сейчас перегружен или находится на обслуживании.",
    defaultActionLabel: "Повторить попытку",
    tone: "danger",
    retryable: true,
  },
  504: {
    code: 504,
    title: "Превышено время ожидания",
    description: "Сервер не успел обработать запрос вовремя.",
    defaultActionLabel: "Повторить попытку",
    tone: "warning",
    retryable: true,
  },
  offline: {
    code: "offline",
    title: "Нет подключения",
    description: "Отсутствует подключение к сети. Проверьте соединение и попробуйте снова.",
    defaultActionLabel: "Повторить попытку",
    tone: "warning",
    retryable: true,
  },
  unknown: {
    code: "unknown",
    title: "Что-то пошло не так",
    description: "Произошла непредвиденная ошибка при работе приложения.",
    defaultActionLabel: "Повторить попытку",
    tone: "danger",
    retryable: true,
  },
};

export interface ErrorPageHtmlOptions {
  code?: ErrorPageCode;
  title?: string;
  description?: string;
  appName?: string;
  technicalCode?: string;
  requestId?: string;
  retryAfter?: number;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  lang?: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHref(href?: string): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("\\")
  ) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function renderErrorPageHtml(options: ErrorPageHtmlOptions = {}): string {
  const code = options.code ?? "unknown";
  const spec = ERROR_PAGE_VARIANTS[code] ?? ERROR_PAGE_VARIANTS.unknown;
  const title = escapeHtml(options.title ?? spec.title);
  const description = escapeHtml(options.description ?? spec.description);
  const appName = escapeHtml(options.appName ?? "Orbit");
  const technical = escapeHtml(
    options.technicalCode
      ? `${String(code).toUpperCase()} · ${options.technicalCode}`
      : String(code).toUpperCase(),
  );
  const requestId = options.requestId ? escapeHtml(options.requestId) : null;
  const retryAfterSec =
    typeof options.retryAfter === "number" && options.retryAfter > 0
      ? Math.ceil(options.retryAfter)
      : null;

  const primaryHref = sanitizeHref(options.primaryHref);
  const secondaryHref = sanitizeHref(options.secondaryHref);
  const primaryLabel = escapeHtml(options.primaryLabel ?? spec.defaultActionLabel);
  const secondaryLabel = options.secondaryLabel ? escapeHtml(options.secondaryLabel) : null;

  const toneBg =
    spec.tone === "danger"
      ? "var(--icon-danger-bg)"
      : spec.tone === "warning"
        ? "var(--icon-warning-bg)"
        : "var(--input)";
  const toneInk =
    spec.tone === "danger"
      ? "var(--danger)"
      : spec.tone === "warning"
        ? "var(--warning)"
        : "var(--secondary)";

  return `<!doctype html>
<html lang="${escapeHtml(options.lang ?? "ru")}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — ${appName}</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #eef2f8;
      --surface: rgba(255, 255, 255, 0.78);
      --border: rgba(16, 19, 24, 0.10);
      --text: #101318;
      --secondary: #4a5568;
      --muted: #64748b;
      --input: rgba(16, 19, 24, 0.05);
      --accent: #3b82f6;
      --on-accent: #ffffff;
      --warning: #d97706;
      --danger: #dc2626;
      --icon-warning-bg: rgba(217, 119, 6, 0.12);
      --icon-danger-bg: rgba(220, 38, 38, 0.12);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0b0e14;
        --surface: rgba(22, 27, 36, 0.78);
        --border: rgba(242, 243, 246, 0.12);
        --text: #f2f3f6;
        --secondary: #a1aab8;
        --muted: #7c8594;
        --input: rgba(242, 243, 246, 0.08);
        --warning: #f59e0b;
        --danger: #f87171;
        --icon-warning-bg: rgba(245, 158, 11, 0.16);
        --icon-danger-bg: rgba(248, 113, 113, 0.16);
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background:
        radial-gradient(65% 55% at 15% 10%, rgba(59, 130, 246, 0.14), transparent 70%),
        radial-gradient(60% 50% at 85% 90%, rgba(59, 130, 246, 0.10), transparent 70%),
        var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .brand-dot {
      width: 28px;
      height: 28px;
      border-radius: 10px;
      background: var(--accent);
      color: var(--on-accent);
      display: grid;
      place-items: center;
      font-size: 14px;
      font-weight: 700;
    }
    .card {
      width: 100%;
      max-width: 460px;
      border-radius: 28px;
      border: 1px solid var(--border);
      background: var(--surface);
      backdrop-filter: blur(22px) saturate(1.4);
      -webkit-backdrop-filter: blur(22px) saturate(1.4);
      padding: 28px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.10);
    }
    .icon-tile {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      background: ${toneBg};
      color: ${toneInk};
      display: grid;
      place-items: center;
      margin-bottom: 16px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 22px;
      line-height: 28px;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    p {
      margin: 0;
      font-size: 14px;
      line-height: 21px;
      color: var(--secondary);
    }
    .retry-note {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 12px;
      background: var(--input);
      font-size: 13px;
      color: var(--text);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 20px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 40px;
      padding: 0 16px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
    }
    .btn-primary {
      background: var(--accent);
      color: var(--on-accent);
    }
    .btn-secondary {
      background: var(--input);
      color: var(--text);
      border-color: var(--border);
    }
    .meta {
      margin-top: 20px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      gap: 8px 14px;
      font-size: 12px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
  </style>
</head>
<body>
  <div class="brand">
    <span class="brand-dot" aria-hidden="true">${escapeHtml(appName.slice(0, 1).toUpperCase())}</span>
    <span>${appName}</span>
  </div>
  <main class="card" role="main">
    <div class="icon-tile" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
    </div>
    <h1>${title}</h1>
    <p>${description}</p>
    ${retryAfterSec ? `<div class="retry-note">Повторная попытка будет доступна через ${retryAfterSec} сек.</div>` : ""}
    ${
      primaryHref || secondaryHref
        ? `<div class="actions">
      ${primaryHref ? `<a class="btn btn-primary" href="${escapeHtml(primaryHref)}">${primaryLabel}</a>` : ""}
      ${secondaryHref && secondaryLabel ? `<a class="btn btn-secondary" href="${escapeHtml(secondaryHref)}">${secondaryLabel}</a>` : ""}
    </div>`
        : ""
    }
    <div class="meta">
      <span>Код: ${technical}</span>
      ${requestId ? `<span>Запрос: ${requestId}</span>` : ""}
    </div>
  </main>
</body>
</html>`;
}
