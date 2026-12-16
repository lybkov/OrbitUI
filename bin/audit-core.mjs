import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { gunzipSync } from "node:zlib";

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

const ORBIT_OVERRIDE_SELECTORS = [
  ".orb-card",
  ".orb-dock",
  ".orb-popover",
  ".glass",
  ".modal-panel",
  ".checkbox-control",
];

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

function loadOrbitTokenContract(orbitRoot) {
  const distStyles = join(orbitRoot, "dist", "styles.css");
  if (existsSync(distStyles)) {
    return collectDefinedCssVars([distStyles]);
  }
  const srcTokens = join(orbitRoot, "src", "tokens", "tokens.css");
  if (existsSync(srcTokens)) {
    return collectDefinedCssVars([srcTokens]);
  }
  return new Set();
}

function loadOrbitStylesClasses(orbitRoot) {
  const stylesPath = join(orbitRoot, "dist", "styles.css");
  if (!existsSync(stylesPath)) return null;
  const raw = readFileSync(stylesPath, "utf8");
  return raw.replace(/\\(.)/g, "$1");
}

function parseSemver(version) {
  const m = String(version).trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    pre: m[4] ? m[4].split(".").map((p) => (/^\d+$/.test(p) ? Number(p) : p)) : [],
  };
}

function compareIdentifiers(a, b) {
  const aNum = typeof a === "number";
  const bNum = typeof b === "number";
  if (aNum && bNum) return a - b;
  if (aNum) return -1;
  if (bNum) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareSemver(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (a.pre.length === 0 && b.pre.length === 0) return 0;
  if (a.pre.length === 0) return 1;
  if (b.pre.length === 0) return -1;
  const len = Math.max(a.pre.length, b.pre.length);
  for (let i = 0; i < len; i++) {
    if (i >= a.pre.length) return -1;
    if (i >= b.pre.length) return 1;
    const diff = compareIdentifiers(a.pre[i], b.pre[i]);
    if (diff !== 0) return diff;
  }
  return 0;
}

function expandComparator(token) {
  const t = token.trim();
  if (!t || t === "*" || t.toLowerCase() === "x") {
    return [{ op: ">=", ver: parseSemver("0.0.0") }];
  }
  const opMatch = t.match(/^(>=|<=|>|<|=|\^|~)?(.+)$/);
  if (!opMatch) return null;
  const op = opMatch[1] ?? "=";
  const rawVer = opMatch[2].trim();

  const xMatch = rawVer.match(/^(\d+)(?:\.(\d+|x|X|\*))?(?:\.(\d+|x|X|\*))?$/);
  if (xMatch && (rawVer.includes("x") || rawVer.includes("X") || rawVer.includes("*") || rawVer.split(".").length < 3)) {
    const maj = Number(xMatch[1]);
    const minWild = !xMatch[2] || xMatch[2] === "x" || xMatch[2] === "X" || xMatch[2] === "*";
    const min = minWild ? 0 : Number(xMatch[2]);
    if (minWild) {
      return [
        { op: ">=", ver: parseSemver(`${maj}.0.0`) },
        { op: "<", ver: parseSemver(`${maj + 1}.0.0-0`) },
      ];
    }
    return [
      { op: ">=", ver: parseSemver(`${maj}.${min}.0`) },
      { op: "<", ver: parseSemver(`${maj}.${min + 1}.0-0`) },
    ];
  }

  const ver = parseSemver(rawVer);
  if (!ver) return null;

  if (op === "^") {
    let upper;
    if (ver.major > 0) upper = parseSemver(`${ver.major + 1}.0.0-0`);
    else if (ver.minor > 0) upper = parseSemver(`0.${ver.minor + 1}.0-0`);
    else upper = parseSemver(`0.0.${ver.patch + 1}-0`);
    return [{ op: ">=", ver }, { op: "<", ver: upper }];
  }
  if (op === "~") {
    const upper = parseSemver(`${ver.major}.${ver.minor + 1}.0-0`);
    return [{ op: ">=", ver }, { op: "<", ver: upper }];
  }
  return [{ op, ver }];
}

function satisfiesComparator(ver, comp) {
  const cmp = compareSemver(ver, comp.ver);
  if (comp.op === ">=") return cmp >= 0;
  if (comp.op === "<=") return cmp <= 0;
  if (comp.op === ">") return cmp > 0;
  if (comp.op === "<") return cmp < 0;
  return cmp === 0;
}

function satisfiesRange(versionStr, rangeStr) {
  const ver = parseSemver(versionStr);
  if (!ver) return null;
  const orBranches = String(rangeStr).split("||");
  let parsedAny = false;
  for (const branch of orBranches) {
    const tokens = branch.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const comps = [];
    let valid = true;
    for (const tok of tokens) {
      const expanded = expandComparator(tok);
      if (!expanded) {
        valid = false;
        break;
      }
      comps.push(...expanded);
    }
    if (!valid) continue;
    parsedAny = true;
    if (comps.every((c) => satisfiesComparator(ver, c))) {
      return true;
    }
  }
  return parsedAny ? false : null;
}

function getMinimumVersionFromRange(rangeStr) {
  const branches = String(rangeStr).split("||");
  let lowest = null;
  for (const branch of branches) {
    const tokens = branch.trim().split(/\s+/).filter(Boolean);
    for (const tok of tokens) {
      const expanded = expandComparator(tok);
      if (!expanded) continue;
      for (const c of expanded) {
        if ((c.op === ">=" || c.op === "=" || c.op === ">") && (!lowest || compareSemver(c.ver, lowest) < 0)) {
          lowest = c.ver;
        }
      }
    }
  }
  return lowest;
}

function isCompatibleRangeOrVersion(specifier, compatibleRange) {
  const str = String(specifier).trim();
  const exact = parseSemver(str);
  if (exact) {
    return satisfiesRange(str, compatibleRange);
  }
  const minVer = getMinimumVersionFromRange(str);
  if (!minVer) return null;
  const minStr = `${minVer.major}.${minVer.minor}.${minVer.patch}${minVer.pre.length ? "-" + minVer.pre.join(".") : ""}`;
  return satisfiesRange(minStr, compatibleRange);
}

function readPackageVersionFromTgz(tgzPath) {
  if (!existsSync(tgzPath)) return null;
  try {
    const buf = gunzipSync(readFileSync(tgzPath));
    let offset = 0;
    while (offset + 512 <= buf.length) {
      const header = buf.subarray(offset, offset + 512);
      if (header.every((b) => b === 0)) break;
      const name = header.subarray(0, 100).toString("utf8").replace(/\0.*$/, "");
      const sizeOctal = header.subarray(124, 136).toString("utf8").replace(/\0.*$/, "").trim();
      const size = sizeOctal ? parseInt(sizeOctal, 8) : 0;
      offset += 512;
      if (name === "package/package.json" && size > 0 && offset + size <= buf.length) {
        const pkg = JSON.parse(buf.subarray(offset, offset + size).toString("utf8"));
        return pkg.version ? String(pkg.version) : null;
      }
      offset += Math.ceil(size / 512) * 512;
    }
  } catch {
    return null;
  }
  return null;
}

function resolveInstalledOrbitVersion(targetDir, declaredStr) {
  const installedPkg = join(targetDir, "node_modules", "@lybkov", "orbitui", "package.json");
  if (existsSync(installedPkg)) {
    try {
      const pkg = JSON.parse(readFileSync(installedPkg, "utf8"));
      if (pkg.version) return String(pkg.version);
    } catch {
      return null;
    }
  }
  if (declaredStr && declaredStr.startsWith("file:") && declaredStr.endsWith(".tgz")) {
    const tgzVer = readPackageVersionFromTgz(resolve(targetDir, declaredStr.slice(5)));
    if (tgzVer) return tgzVer;
  }
  const lockPath = join(targetDir, "package-lock.json");
  if (existsSync(lockPath)) {
    try {
      const lock = JSON.parse(readFileSync(lockPath, "utf8"));
      const lockEntry = lock.packages?.["node_modules/@lybkov/orbitui"];
      if (lockEntry?.version) return String(lockEntry.version);
    } catch {
      return null;
    }
  }
  return null;
}

function extractOrbitImports(content) {
  const imported = new Set();
  const importRe = /import\s*\{([^}]+)\}\s*from\s*["']@lybkov\/orbitui["']/gs;
  let m;
  while ((m = importRe.exec(content)) !== null) {
    const specifiers = m[1].split(",");
    for (const raw of specifiers) {
      const cleaned = raw.trim().replace(/^type\s+/, "");
      if (!cleaned) continue;
      const parts = cleaned.split(/\s+as\s+/);
      imported.add(parts[0].trim());
    }
  }
  return imported;
}

function checkVersionCompatibility(targetDir, compatibleRange, confirmed, warnings) {
  const pkgPath = join(targetDir, "package.json");
  if (!existsSync(pkgPath)) return;
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    const declared = deps["@lybkov/orbitui"];
    if (!declared) return;

    const declaredStr = String(declared);
    const installed = resolveInstalledOrbitVersion(targetDir, declaredStr);
    const effective = installed ?? (parseSemver(declaredStr) || getMinimumVersionFromRange(declaredStr) ? declaredStr : null);

    if (effective) {
      const ok = isCompatibleRangeOrVersion(effective, compatibleRange);
      if (ok === false) {
        confirmed.push({
          file: "package.json",
          line: 1,
          category: "incompatible_version",
          severity: "confirmed",
          description: `Версия @lybkov/orbitui (${effective}) несовместима с контрактом ${compatibleRange}.`,
          recommendation: `Обновить @lybkov/orbitui до версии, удовлетворяющей ${compatibleRange}.`,
        });
      } else if (ok === null) {
        warnings.push({
          file: "package.json",
          line: 1,
          category: "incompatible_version",
          severity: "warning",
          description: `Диапазон @lybkov/orbitui (${effective}) требует проверки фактической установленной версии.`,
          recommendation: `Убедиться, что установлена версия из контракта ${compatibleRange}.`,
        });
      }
      if (installed && (parseSemver(declaredStr) || getMinimumVersionFromRange(declaredStr))) {
        const declaredOk = isCompatibleRangeOrVersion(declaredStr, compatibleRange);
        if (declaredOk === false && ok === true) {
          warnings.push({
            file: "package.json",
            line: 1,
            category: "incompatible_version",
            severity: "warning",
            description: `Заявленная зависимость (${declaredStr}) не соответствует ${compatibleRange}, хотя установлен ${installed}.`,
            recommendation: `Обновить диапазон @lybkov/orbitui в package.json до ${compatibleRange}.`,
          });
        }
      }
    } else if (declaredStr.startsWith("file:") || declaredStr.startsWith("github:")) {
      warnings.push({
        file: "package.json",
        line: 1,
        category: "incompatible_version",
        severity: "warning",
        description: `Не удалось статически определить SemVer для зависимости ${declaredStr}.`,
        recommendation: `Убедиться, что установлен пакет @lybkov/orbitui (${compatibleRange}).`,
      });
    }
  } catch {
    return;
  }
}

export function runOrbitAudit(targetDir, options = {}) {
  const orbitRoot = options.orbitRoot ?? join(import.meta.dirname, "..");
  const compatibleRange = options.compatibleRange ?? options.minOrbitVersion ?? ">=0.20.0 <1.0.0";
  const confirmed = [];
  const warnings = [];

  const orbitVars = options.orbitVars ?? loadOrbitTokenContract(orbitRoot);
  const srcRoot = existsSync(join(targetDir, "src")) ? join(targetDir, "src") : targetDir;
  const codeFiles = walkFiles(srcRoot, [".ts", ".tsx", ".js", ".jsx"]);
  const cssFiles = walkFiles(srcRoot, [".css"]);
  const appDefinedVars = collectDefinedCssVars(cssFiles);
  const knownVars = new Set([...orbitVars, ...appDefinedVars]);
  const orbitStylesNormalized = options.orbitStylesNormalized ?? loadOrbitStylesClasses(orbitRoot);

  checkVersionCompatibility(targetDir, compatibleRange, confirmed, warnings);

  for (const file of [...codeFiles, ...cssFiles]) {
    const rel = relative(targetDir, file);
    if (rel.includes("test/") || rel.includes("__tests__") || rel.endsWith(".test.tsx") || rel.endsWith(".test.ts")) {
      continue;
    }
    const content = readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/);
    const isCss = file.endsWith(".css");
    const orbitImports = isCss ? new Set() : extractOrbitImports(content);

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

      if (isCss) {
        const defMatch = line.match(/^\s*(--[a-zA-Z0-9-]+)\s*:/);
        if (defMatch && orbitVars.has(defMatch[1])) {
          confirmed.push({
            file: rel,
            line: lineNo,
            category: "unauthorized_override",
            severity: "confirmed",
            description: `Переопределение системного токена OrbitUI ${defMatch[1]}.`,
            recommendation: "Удалить переопределение токена и использовать стандартную тему/плотность OrbitUI.",
          });
        }
        if (ORBIT_OVERRIDE_SELECTORS.some((sel) => line.includes(sel))) {
          confirmed.push({
            file: rel,
            line: lineNo,
            category: "unauthorized_override",
            severity: "confirmed",
            description: "Переопределение стандартного класса компонента OrbitUI в CSS.",
            recommendation: "Использовать публичные пропсы компонента вместо CSS-переопределений.",
          });
        }
        if (/!important/.test(line) && (line.includes(".orb-") || /--[a-zA-Z0-9-]+/.test(line))) {
          confirmed.push({
            file: rel,
            line: lineNo,
            category: "unauthorized_override",
            severity: "confirmed",
            description: "Принудительное переопределение стилей/токенов OrbitUI через !important.",
            recommendation: "Удалить !important и использовать пропсы/плотность OrbitUI.",
          });
        }
        continue;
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

      if (/\borb:![a-zA-Z0-9_\-[\]()/:.]+/.test(line)) {
        confirmed.push({
          file: rel,
          line: lineNo,
          category: "unauthorized_override",
          severity: "confirmed",
          description: "Несогласованное переопределение оформления через orb:!important.",
          recommendation: "Использовать публичные пропсы компонента OrbitUI.",
        });
      }

      if (/\borb:\$\{/.test(line)) {
        warnings.push({
          file: rel,
          line: lineNo,
          category: "nonexistent_class",
          severity: "warning",
          description: "Динамически формируемый класс orb: не поддаётся статической проверке.",
          recommendation: "Использовать статические классы или компоненты OrbitUI.",
        });
      }

      if (orbitStylesNormalized) {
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
              recommendation: "Использовать стандартный компонент OrbitUI вместо несуществующего orb:* класса.",
            });
          }
        }
      }

      const exportFnRe = /export\s+(?:function|const)\s+([A-Z][A-Za-z0-9_]*)\b/;
      const em = line.match(exportFnRe);
      if (em && STANDARD_ORBIT_COMPONENTS.has(em[1])) {
        const name = em[1];
        const usesOrbit = orbitImports.has(name);
        const rawHtmlRe = /<(?:button|table|select|input|dialog)\b|className=["'][^"']*\bauth-(?:btn|table|card|badge|alert|select)\b/;
        if (!usesOrbit && rawHtmlRe.test(content)) {
          confirmed.push({
            file: rel,
            line: lineNo,
            category: "duplicate_component",
            severity: "confirmed",
            description: `Локальный дубликат штатного компонента OrbitUI (${name}) с нативной/устаревшей разметкой.`,
            recommendation: `Импортировать ${name} напрямую из @lybkov/orbitui.`,
          });
        } else if (!usesOrbit) {
          warnings.push({
            file: rel,
            line: lineNo,
            category: "duplicate_component",
            severity: "warning",
            description: `Символ ${name} совпадает со штатным компонентом OrbitUI и не импортирует ${name} напрямую.`,
            recommendation: `Проверить, является ли ${name} бизнес-компонентом или дубликатом OrbitUI.`,
          });
        } else if (rawHtmlRe.test(content)) {
          warnings.push({
            file: rel,
            line: lineNo,
            category: "duplicate_component",
            severity: "warning",
            description: `Адаптер ${name} использует @lybkov/orbitui, но содержит нативные HTML-элементы.`,
            recommendation: `Проверить, что ${name} не подменяет стандартный компонент OrbitUI.`,
          });
        }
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

      if (/style=\{\{[^}]*(?:borderRadius|boxShadow|backgroundColor|fontFamily)\s*:/.test(line)) {
        warnings.push({
          file: rel,
          line: lineNo,
          category: "unauthorized_override",
          severity: "warning",
          description: "Inline-переопределение визуальных параметров (borderRadius/boxShadow/backgroundColor/fontFamily).",
          recommendation: "Использовать токены и пропсы OrbitUI.",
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
