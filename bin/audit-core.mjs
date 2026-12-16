import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

export const LEGACY_TOKEN_PREFIXES = [
  "--space-",
  "--radius-",
  "--surface-",
  "--text-secondary",
  "--text-tertiary",
  "--text-label-size",
  "--text-caption-size",
  "--content-max-width",
];

export const STANDARD_ORBIT_COMPONENTS = new Set([
  "Button",
  "IconButton",
  "Input",
  "PasswordInput",
  "SearchInput",
  "Textarea",
  "Select",
  "MultiSelect",
  "Checkbox",
  "Switch",
  "Card",
  "SectionCard",
  "MetricCard",
  "DataTable",
  "Badge",
  "Alert",
  "Modal",
  "AdaptiveDialog",
  "ConfirmDialog",
  "Tabs",
  "Breadcrumbs",
  "Pagination",
  "DropdownMenu",
  "ToastProvider",
  "PageContainer",
  "PageHeading",
  "PageSection",
  "ActionBar",
  "Grid",
  "Stack",
  "Inline",
  "Heading",
  "Text",
  "Caption",
  "Mono",
]);

function walkFiles(dir, exts) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git" || entry.name === "vendor") {
      continue;
    }
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function collectDefinedCssVars(files) {
  const vars = new Set();
  const defRe = /(--[a-zA-Z0-9-]+)\s*:/g;
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    let m;
    while ((m = defRe.exec(content)) !== null) {
      vars.add(m[1]);
    }
  }
  return vars;
}

function loadOrbitStylesClasses(orbitRoot) {
  const stylesPath = join(orbitRoot, "dist", "styles.css");
  if (!existsSync(stylesPath)) return null;
  const raw = readFileSync(stylesPath, "utf8");
  return raw.replace(/\\(.)/g, "$1");
}

function parseSemver(version) {
  const m = String(version).match(/(\d+)\.(\d+)\.(\d+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function isVersionBelow(actual, minRequired) {
  const a = parseSemver(actual);
  const b = parseSemver(minRequired);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a[i] < b[i]) return true;
    if (a[i] > b[i]) return false;
  }
  return false;
}

export function runOrbitAudit(targetDir, options = {}) {
  const orbitRoot = options.orbitRoot ?? join(import.meta.dirname, "..");
  const minOrbitVersion = options.minOrbitVersion ?? "0.20.0";
  const confirmed = [];
  const warnings = [];

  const orbitTokensPath = join(orbitRoot, "src", "tokens", "tokens.css");
  const orbitVars = existsSync(orbitTokensPath)
    ? collectDefinedCssVars([orbitTokensPath])
    : new Set();

  const srcRoot = existsSync(join(targetDir, "src")) ? join(targetDir, "src") : targetDir;
  const codeFiles = walkFiles(srcRoot, [".ts", ".tsx", ".js", ".jsx"]);
  const cssFiles = walkFiles(srcRoot, [".css"]);
  const appDefinedVars = collectDefinedCssVars(cssFiles);
  const knownVars = new Set([...orbitVars, ...appDefinedVars]);

  const orbitStylesNormalized = options.orbitStylesNormalized ?? loadOrbitStylesClasses(orbitRoot);

  const pkgPath = join(targetDir, "package.json");
  let hasTailwind = false;
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      hasTailwind = Boolean(deps.tailwindcss || deps["@tailwindcss/vite"]);
      const orbitDep = deps["@lybkov/orbitui"];
      if (orbitDep && !String(orbitDep).startsWith("file:")) {
        if (isVersionBelow(orbitDep, minOrbitVersion)) {
          confirmed.push({
            file: "package.json",
            line: 1,
            category: "incompatible_version",
            severity: "confirmed",
            description: `Установлена устаревшая версия @lybkov/orbitui (${orbitDep}), требуется >= ${minOrbitVersion}.`,
            recommendation: `Обновить @lybkov/orbitui до версии >= ${minOrbitVersion}.`,
          });
        }
      } else if (orbitDep && String(orbitDep).includes("0.19.")) {
        confirmed.push({
          file: "package.json",
          line: 1,
          category: "incompatible_version",
          severity: "confirmed",
          description: `Обнаружен локальный пакет ${orbitDep} ниже целевой версии ${minOrbitVersion}.`,
          recommendation: `Обновить vendor-пакет @lybkov/orbitui до >= ${minOrbitVersion}.`,
        });
      }
    } catch {
      // ignore invalid package.json
    }
  }

  for (const file of [...codeFiles, ...cssFiles]) {
    const rel = relative(targetDir, file);
    if (rel.includes("test/") || rel.includes("__tests__") || rel.endsWith(".test.tsx") || rel.endsWith(".test.ts")) {
      continue;
    }
    const lines = readFileSync(file, "utf8").split(/\r?\n/);

    for (let idx = 0; idx < lines.length; idx++) {
      const lineNo = idx + 1;
      const line = lines[idx];

      const varRe = /var\((--[a-zA-Z0-9-]+)(?:\s*,[^)]*)?\)/g;
      let vm;
      while ((vm = varRe.exec(line)) !== null) {
        const varName = vm[1];
        const isLegacy = LEGACY_TOKEN_PREFIXES.some((p) => varName.startsWith(p));
        if (isLegacy) {
          confirmed.push({
            file: rel,
            line: lineNo,
            category: "deprecated_token",
            severity: "confirmed",
            description: `Используется устаревший токен ${varName}.`,
            recommendation: "Заменить на стандартный токен или компонент OrbitUI.",
          });
        } else if (knownVars.size > 0 && !knownVars.has(varName)) {
          confirmed.push({
            file: rel,
            line: lineNo,
            category: "undefined_css_var",
            severity: "confirmed",
            description: `Неопределённая CSS-переменная ${varName}.`,
            recommendation: "Использовать токен из контракта OrbitUI (DESIGN_TOKENS.md).",
          });
        }
      }

      if (/(?:sm|md|lg|xl|hover|focus):orb:/.test(line)) {
        confirmed.push({
          file: rel,
          line: lineNo,
          category: "nonexistent_class",
          severity: "confirmed",
          description: "Неверный порядок префикса Tailwind v4 (variant:orb:* вместо orb:variant:*).",
          recommendation: "Использовать синтаксис orb:md:... либо штатный компонент OrbitUI.",
        });
      }

      if (!hasTailwind && orbitStylesNormalized) {
        const orbRe = /\b(orb:[a-zA-Z0-9_\-[\]()/:.]+)/g;
        let om;
        while ((om = orbRe.exec(line)) !== null) {
          const cls = om[1];
          if (!orbitStylesNormalized.includes(`.${cls}`)) {
            confirmed.push({
              file: rel,
              line: lineNo,
              category: "nonexistent_class",
              severity: "confirmed",
              description: `Класс ${cls} отсутствует в собранном @lybkov/orbitui/styles.css.`,
              recommendation: "Использовать стандартный компонент OrbitUI вместо произвольного orb:* класса.",
            });
          }
        }
      }

      if (file.endsWith(".css") && /!important/.test(line) && (line.includes(".orb-") || line.includes("--card-") || line.includes("--pad") || line.includes("--button-h"))) {
        confirmed.push({
          file: rel,
          line: lineNo,
          category: "unauthorized_override",
          severity: "confirmed",
          description: "Принудительное переопределение стилей/токенов OrbitUI через !important.",
          recommendation: "Удалить переопределение и использовать пропсы/плотность OrbitUI.",
        });
      }

      const exportFnRe = /export\s+(?:function|const)\s+([A-Z][A-Za-z0-9_]*)\b/;
      const em = line.match(exportFnRe);
      if (em && STANDARD_ORBIT_COMPONENTS.has(em[1]) && !rel.startsWith("src/components/")) {
        warnings.push({
          file: rel,
          line: lineNo,
          category: "duplicate_component",
          severity: "warning",
          description: `Экспортируется символ ${em[1]}, совпадающий со штатным компонентом OrbitUI.`,
          recommendation: `Проверить необходимость локальной реализации и заменить на @lybkov/orbitui (${em[1]}).`,
        });
      } else if (em && STANDARD_ORBIT_COMPONENTS.has(em[1]) && rel.includes("components/ui/")) {
        confirmed.push({
          file: rel,
          line: lineNo,
          category: "duplicate_component",
          severity: "confirmed",
          description: `Локальная обёртка/дубликат штатного компонента OrbitUI: ${em[1]}.`,
          recommendation: `Импортировать ${em[1]} напрямую из @lybkov/orbitui.`,
        });
      }

      if (/style=\{\{[^}]*(?:display:\s*["'](?:grid|flex)["']|gridTemplateColumns)/.test(line)) {
        warnings.push({
          file: rel,
          line: lineNo,
          category: "layout_violation",
          severity: "warning",
          description: "Ручная inline-компоновка (flex/grid) вместо примитивов Grid/Stack/Inline.",
          recommendation: "Заменить на Grid, Stack или Inline из @lybkov/orbitui.",
        });
      }

      if (/\b(?:TODO_STUB|ORBITUI_STUB|placeholder-stub)\b/i.test(line)) {
        confirmed.push({
          file: rel,
          line: lineNo,
          category: "unused_stub",
          severity: "confirmed",
          description: "Обнаружена неиспользуемая/незакрытая заглушка компонента.",
          recommendation: "Заменить заглушку на штатный компонент OrbitUI или согласовать расширение.",
        });
      }
    }
  }

  return {
    targetDir,
    summary: {
      confirmedCount: confirmed.length,
      warningCount: warnings.length,
    },
    confirmed,
    warnings,
  };
}
