export type ErrorPageCode =
  | 400
  | 401
  | 403
  | 404
  | 405
  | 409
  | 422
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
    title: "Необходимо авторизоваться",
    description: "Для продолжения работы необходимо выполнить вход в систему.",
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
  405: {
    code: 405,
    title: "Действие недоступно",
    description: "Выбранный метод или действие не поддерживается для этого ресурса.",
    defaultActionLabel: "Вернуться назад",
    tone: "warning",
    retryable: false,
  },
  409: {
    code: 409,
    title: "Конфликт данных",
    description: "Состояние ресурса изменилось. Обновите данные и повторите попытку.",
    defaultActionLabel: "Обновить",
    tone: "warning",
    retryable: false,
  },
  422: {
    code: 422,
    title: "Ошибка проверки данных",
    description: "Переданные данные не прошли проверку. Проверьте значения и повторите запрос.",
    defaultActionLabel: "Вернуться назад",
    tone: "warning",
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
    title: "Ошибка соединения",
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
    title: "Универсальная страница ошибки",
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
  correlationId?: string;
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

export function renderErrorPageTemplate(): string {
  return `<!doctype html>
<html lang="{{LANG}}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{{TITLE}} — {{APP_NAME}}</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #e8ebf0;
      --surface: rgba(255, 255, 255, 0.76);
      --border: #d9dde6;
      --divider: #e1e4ec;
      --text: #101318;
      --secondary: #4b5568;
      --muted: #626c80;
      --input: #eef0f5;
      --accent: #0965df;
      --on-accent: #ffffff;
      --warning: #98630f;
      --danger: #c92c3b;
      --icon-warning-bg: #f5ead5;
      --icon-danger-bg: #f7e1e4;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #191a1d;
        --surface: rgba(45, 47, 51, 0.82);
        --border: #353840;
        --divider: #30333b;
        --text: #f2f3f6;
        --secondary: #b0b5c1;
        --muted: #a0a8b7;
        --input: #222428;
        --accent: #8ab6ff;
        --on-accent: #101318;
        --warning: #fbbf24;
        --danger: #f87171;
        --icon-warning-bg: #403521;
        --icon-danger-bg: #442b30;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      font-family: "Inter Variable", Inter, system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(65% 55% at 15% 10%, rgba(22, 119, 255, 0.12), transparent 70%),
        radial-gradient(60% 50% at 85% 90%, rgba(22, 119, 255, 0.08), transparent 70%),
        var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      font-size: 22px;
      line-height: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .brand-dot {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: var(--accent);
      color: var(--on-accent);
      display: grid;
      place-items: center;
      font-size: 14px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .card {
      width: 100%;
      max-width: 460px;
      border-radius: 32px;
      border: 1px solid var(--border);
      background: var(--surface);
      backdrop-filter: blur(22px) saturate(1.4);
      -webkit-backdrop-filter: blur(22px) saturate(1.4);
      padding: 24px;
      box-shadow: 0 12px 40px rgba(31, 41, 65, 0.09);
    }
    .icon-tile {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      background: var(--input);
      color: var(--secondary);
      display: grid;
      place-items: center;
      margin-bottom: 16px;
    }
    .card[data-tone="warning"] .icon-tile {
      background: var(--icon-warning-bg);
      color: var(--warning);
    }
    .card[data-tone="danger"] .icon-tile {
      background: var(--icon-danger-bg);
      color: var(--danger);
    }
    h1 {
      margin: 0 0 6px;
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
      margin-top: 18px;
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
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--input);
      border: 1px solid var(--border);
      font-size: 12px;
      font-weight: 600;
      color: var(--secondary);
      font-variant-numeric: tabular-nums;
      margin-bottom: 8px;
    }
    .meta {
      margin-top: 18px;
      padding-top: 12px;
      border-top: 1px solid var(--divider);
      font-size: 12px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    details.tech summary {
      cursor: pointer;
      user-select: none;
      font-weight: 500;
      color: var(--secondary);
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    details.tech summary::-webkit-details-marker { display: none; }
    .tech-body {
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 12px;
      background: var(--input);
      display: flex;
      flex-direction: column;
      gap: 4px;
      word-break: break-word;
    }
    .copy-btn {
      margin-top: 8px;
      align-self: flex-start;
      padding: 4px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 12px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <main class="card" role="main" data-tone="{{TONE}}">
    <header class="brand">
      <span class="brand-dot" aria-hidden="true">{{APP_INITIAL}}</span>
      <span>{{APP_NAME}}</span>
    </header>
    <div class="icon-tile" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
    </div>
    <!--IF:STATUS_BADGE--><div class="status-badge">HTTP {{STATUS_CODE}}</div><!--ENDIF:STATUS_BADGE-->
    <h1>{{TITLE}}</h1>
    <p>{{DESCRIPTION}}</p>
    <!--IF:RETRY_AFTER--><div class="retry-note" id="retry-note" data-retry-after="{{RETRY_AFTER}}">Повторная попытка будет доступна через <span id="retry-sec">{{RETRY_AFTER}}</span> сек.</div><!--ENDIF:RETRY_AFTER-->
    <!--IF:ACTIONS--><div class="actions"><!--IF:PRIMARY--><a class="btn btn-primary" href="{{PRIMARY_HREF}}">{{PRIMARY_LABEL}}</a><!--ENDIF:PRIMARY--><!--IF:SECONDARY--><a class="btn btn-secondary" href="{{SECONDARY_HREF}}">{{SECONDARY_LABEL}}</a><!--ENDIF:SECONDARY--></div><!--ENDIF:ACTIONS-->
    <div class="meta">
      <details class="tech">
        <summary><span>Технические сведения</span><span>▾</span></summary>
        <div class="tech-body" id="tech-info">
          <span>Код: {{TECHNICAL_CODE}}</span>
          <!--IF:REQUEST_ID--><span>Request ID: {{REQUEST_ID}}</span><!--ENDIF:REQUEST_ID-->
          <!--IF:CORRELATION_ID--><span>Correlation ID: {{CORRELATION_ID}}</span><!--ENDIF:CORRELATION_ID-->
          <button type="button" class="copy-btn" id="copy-diag">Скопировать диагностику</button>
        </div>
      </details>
    </div>
  </main>
  <script>
    (function () {
      var note = document.getElementById("retry-note");
      var secEl = document.getElementById("retry-sec");
      if (note && secEl) {
        var left = parseInt(note.getAttribute("data-retry-after") || "0", 10);
        if (left > 0) {
          var timer = setInterval(function () {
            left -= 1;
            if (left <= 0) {
              clearInterval(timer);
              note.textContent = "Можно повторить попытку.";
            } else {
              secEl.textContent = String(left);
            }
          }, 1000);
        }
      }
      var btn = document.getElementById("copy-diag");
      if (btn && navigator.clipboard) {
        btn.addEventListener("click", function () {
          var box = document.getElementById("tech-info");
          var text = box ? box.innerText.replace("Скопировать диагностику", "").trim() : "";
          navigator.clipboard.writeText(text).then(function () {
            btn.textContent = "Скопировано";
          }).catch(function () {});
        });
      }
    })();
  </script>
</body>
</html>`;
}

function applySection(tpl: string, key: string, visible: boolean): string {
  const re = new RegExp(`<!--IF:${key}-->([\\s\\S]*?)<!--ENDIF:${key}-->`, "g");
  return tpl.replace(re, visible ? "$1" : "");
}

export function renderErrorPageHtml(options: ErrorPageHtmlOptions = {}): string {
  const code = options.code ?? "unknown";
  const spec = ERROR_PAGE_VARIANTS[code] ?? ERROR_PAGE_VARIANTS.unknown;
  const title = escapeHtml(options.title ?? spec.title);
  const description = escapeHtml(options.description ?? spec.description);
  const appName = escapeHtml(options.appName ?? "Orbit");
  const appInitial = escapeHtml((options.appName ?? "Orbit").slice(0, 1).toUpperCase());
  const technical = escapeHtml(
    options.technicalCode
      ? `${String(code).toUpperCase()} · ${options.technicalCode}`
      : String(code).toUpperCase(),
  );
  const requestId = options.requestId ? escapeHtml(options.requestId) : "";
  const correlationId = options.correlationId ? escapeHtml(options.correlationId) : "";
  const statusCodeStr = typeof code === "number" ? String(code) : "";
  const retryAfterSec =
    typeof options.retryAfter === "number" && options.retryAfter > 0
      ? String(Math.ceil(options.retryAfter))
      : "";

  const primaryHref = sanitizeHref(options.primaryHref);
  const secondaryHref = sanitizeHref(options.secondaryHref);
  const primaryLabel = escapeHtml(options.primaryLabel ?? spec.defaultActionLabel);
  const secondaryLabel = options.secondaryLabel ? escapeHtml(options.secondaryLabel) : "";
  const hasPrimary = Boolean(primaryHref);
  const hasSecondary = Boolean(secondaryHref && secondaryLabel);

  let out = renderErrorPageTemplate();
  out = applySection(out, "STATUS_BADGE", Boolean(statusCodeStr));
  out = applySection(out, "RETRY_AFTER", Boolean(retryAfterSec));
  out = applySection(out, "ACTIONS", hasPrimary || hasSecondary);
  out = applySection(out, "PRIMARY", hasPrimary);
  out = applySection(out, "SECONDARY", hasSecondary);
  out = applySection(out, "REQUEST_ID", Boolean(requestId));
  out = applySection(out, "CORRELATION_ID", Boolean(correlationId));

  return out
    .replaceAll("{{LANG}}", escapeHtml(options.lang ?? "ru"))
    .replaceAll("{{TITLE}}", title)
    .replaceAll("{{APP_NAME}}", appName)
    .replaceAll("{{APP_INITIAL}}", appInitial)
    .replaceAll("{{TONE}}", spec.tone)
    .replaceAll("{{STATUS_CODE}}", statusCodeStr)
    .replaceAll("{{DESCRIPTION}}", description)
    .replaceAll("{{RETRY_AFTER}}", retryAfterSec)
    .replaceAll("{{PRIMARY_HREF}}", escapeHtml(primaryHref ?? ""))
    .replaceAll("{{PRIMARY_LABEL}}", primaryLabel)
    .replaceAll("{{SECONDARY_HREF}}", escapeHtml(secondaryHref ?? ""))
    .replaceAll("{{SECONDARY_LABEL}}", secondaryLabel)
    .replaceAll("{{TECHNICAL_CODE}}", technical)
    .replaceAll("{{REQUEST_ID}}", requestId)
    .replaceAll("{{CORRELATION_ID}}", correlationId);
}
