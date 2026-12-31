import ipaddr from "ipaddr.js";

export interface PublicServiceMenuItem {
  name: string;
  url: string;
  icon: string;
  icon_svg: string;
  app_id?: string | null;
  accent_color?: string | null;
  icon_light_url?: string | null;
  icon_dark_url?: string | null;
}

export interface SafeSvgNode {
  tag: string;
  props: Record<string, string>;
  children: SafeSvgNode[];
}

const ALLOWED_SVG_TAGS = new Set([
  "svg",
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
  "g",
  "defs",
  "lineargradient",
  "radialgradient",
  "stop",
  "clippath",
  "mask",
  "text",
  "tspan",
]);

const ATTR_TO_REACT: Record<string, string> = {
  id: "id",
  viewbox: "viewBox",
  fill: "fill",
  "fill-opacity": "fillOpacity",
  stroke: "stroke",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-opacity": "strokeOpacity",
  opacity: "opacity",
  d: "d",
  cx: "cx",
  cy: "cy",
  r: "r",
  rx: "rx",
  ry: "ry",
  fx: "fx",
  fy: "fy",
  x: "x",
  y: "y",
  x1: "x1",
  y1: "y1",
  x2: "x2",
  y2: "y2",
  width: "width",
  height: "height",
  points: "points",
  transform: "transform",
  offset: "offset",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  gradientunits: "gradientUnits",
  gradienttransform: "gradientTransform",
  "clip-path": "clipPath",
  mask: "mask",
  "text-anchor": "textAnchor",
  "dominant-baseline": "dominantBaseline",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "font-family": "fontFamily",
};

const VIEWBOX_RE = /^\s*-?\d+(?:\.\d+)?(?:[\s,]+-?\d+(?:\.\d+)?){3}\s*$/;
const LOCAL_URL_REF_RE = /^url\(#[-_a-zA-Z0-9]+\)$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;

const SCHEME_RE = /^https?:\/\//i;
const NUMERIC_LABEL_RE = /^(?:0x[0-9a-f]+|0[0-7]*|[0-9]+)$/i;
const STRICT_IPV4_RE = /^(?:0|[1-9][0-9]{0,2})(?:\.(?:0|[1-9][0-9]{0,2})){3}$/;
const ASCII_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const IPV6_AUTHORITY_RE = /^\[([^\]]+)\](?::([0-9]+))?$/;
const HOST_AUTHORITY_RE = /^([^:]+)(?::([0-9]+))?$/;
const INTERNAL_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".home.arpa",
  ".lan",
  ".intranet",
  ".corp",
  ".home",
  ".invalid",
  ".test",
];

function isGlobalIp(rawHost: string): boolean {
  try {
    const addr = ipaddr.parse(rawHost.replace(/^\[|\]$/g, ""));
    if (addr.kind() === "ipv6" && (addr as ipaddr.IPv6).isIPv4MappedAddress()) {
      return (addr as ipaddr.IPv6).toIPv4Address().range() === "unicast";
    }
    return addr.range() === "unicast";
  } catch {
    return false;
  }
}

function isValidPublicAsciiDomain(asciiHost: string): boolean {
  if (!asciiHost || asciiHost.length > 253) return false;
  if (asciiHost === "localhost" || INTERNAL_SUFFIXES.some((s) => asciiHost.endsWith(s))) {
    return false;
  }
  const labels = asciiHost.split(".");
  if (labels.length < 2) return false;
  if (labels.some((lbl) => !ASCII_LABEL_RE.test(lbl))) return false;
  if (/^[0-9]+$/.test(labels[labels.length - 1] ?? "")) return false;
  return true;
}

export function validatePublicMenuUrl(rawUrl: string): string | null {
  if (typeof rawUrl !== "string") return null;
  const candidate = rawUrl.trim();
  if (!candidate || candidate.includes("\\")) return null;
  for (let i = 0; i < candidate.length; i++) {
    const code = candidate.charCodeAt(i);
    if (code <= 32 || code === 127) return null;
  }
  if (!SCHEME_RE.test(candidate)) return null;

  const afterScheme = candidate.slice(candidate.indexOf("://") + 3);
  const rawAuthority = afterScheme.split(/[/?#]/, 1)[0] ?? "";
  if (!rawAuthority || rawAuthority.includes("@") || rawAuthority.includes("%")) return null;

  let rawHost: string;
  let rawPort: string | undefined;
  if (rawAuthority.startsWith("[")) {
    const m = IPV6_AUTHORITY_RE.exec(rawAuthority);
    if (!m) return null;
    rawHost = m[1] ?? "";
    rawPort = m[2];
  } else {
    const m = HOST_AUTHORITY_RE.exec(rawAuthority);
    if (!m) return null;
    rawHost = m[1] ?? "";
    rawPort = m[2];
  }

  if (rawPort !== undefined) {
    const port = Number(rawPort);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

  const host = rawHost.replace(/\.+$/, "").toLowerCase();
  if (!host || host.includes("..") || host.startsWith(".")) return null;

  if (host.includes(":")) {
    return isGlobalIp(host) ? candidate : null;
  }

  const labels = host.split(".");
  if (labels.every((lbl) => NUMERIC_LABEL_RE.test(lbl))) {
    return STRICT_IPV4_RE.test(host) && isGlobalIp(host) ? candidate : null;
  }

  const asciiHost = parsed.hostname.replace(/\.+$/, "").toLowerCase();
  return isValidPublicAsciiDomain(asciiHost) ? candidate : null;
}

export function normalizeServiceOrigin(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    return new URL(rawUrl).origin.toLowerCase();
  } catch {
    return null;
  }
}

export function parseMenuResponse(raw: unknown): PublicServiceMenuItem[] | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const items = (raw as { items?: unknown }).items;
  if (!Array.isArray(items)) {
    return null;
  }
  const result: PublicServiceMenuItem[] = [];
  for (const entry of items) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
    const item = entry as Record<string, unknown>;
    if (typeof item.name !== "string" || !item.name.trim()) return null;
    if (typeof item.url !== "string") return null;
    const safeUrl = validatePublicMenuUrl(item.url);
    if (!safeUrl) return null;
    if (typeof item.icon !== "string" || !item.icon.trim()) return null;
    if (typeof item.icon_svg !== "string") return null;
    const appId =
      typeof item.app_id === "string" && item.app_id.trim() ? item.app_id.trim() : undefined;
    const accentColor =
      typeof item.accent_color === "string" && HEX_COLOR_RE.test(item.accent_color.trim())
        ? item.accent_color.trim()
        : undefined;
    const iconLightUrl =
      typeof item.icon_light_url === "string"
        ? validatePublicMenuUrl(item.icon_light_url)
        : null;
    const iconDarkUrl =
      typeof item.icon_dark_url === "string"
        ? validatePublicMenuUrl(item.icon_dark_url)
        : null;

    result.push({
      name: item.name.trim(),
      url: safeUrl,
      icon: item.icon.trim(),
      icon_svg: item.icon_svg,
      ...(appId !== undefined ? { app_id: appId } : {}),
      ...(accentColor !== undefined ? { accent_color: accentColor } : {}),
      ...(iconLightUrl !== null ? { icon_light_url: iconLightUrl } : {}),
      ...(iconDarkUrl !== null ? { icon_dark_url: iconDarkUrl } : {}),
    });
  }
  return result;
}

export function parseSafeSvg(svgString: string): SafeSvgNode | null {
  if (typeof svgString !== "string" || !svgString.trim() || typeof DOMParser === "undefined") {
    return null;
  }
  try {
    const doc = new DOMParser().parseFromString(svgString, "image/svg+xml");
    if (doc.querySelector("parsererror")) return null;
    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== "svg") return null;
    const viewBox = root.getAttribute("viewBox");
    if (viewBox !== null && !VIEWBOX_RE.test(viewBox)) return null;

    const visit = (el: Element): SafeSvgNode | null => {
      const tag = el.tagName.toLowerCase();
      if (!ALLOWED_SVG_TAGS.has(tag)) return null;

      const props: Record<string, string> = {};
      for (const attr of Array.from(el.attributes)) {
        const reactKey = ATTR_TO_REACT[attr.name.toLowerCase()];
        if (!reactKey) continue;
        const val = attr.value.trim();
        if (/javascript:|vbscript:/i.test(val)) return null;
        if (/url\s*\(/i.test(val) && !LOCAL_URL_REF_RE.test(val)) return null;
        props[reactKey] = val;
      }

      const children: SafeSvgNode[] = [];
      for (const child of Array.from(el.children)) {
        const parsedChild = visit(child);
        if (!parsedChild) return null;
        children.push(parsedChild);
      }
      return { tag, props, children };
    };

    const ast = visit(root);
    if (!ast || ast.children.length === 0) return null;
    return ast;
  } catch {
    return null;
  }
}

const CACHE_PREFIX = "my_service_menu_cache:v1:";

export function loadCachedMenu(apiUrl: string): PublicServiceMenuItem[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage?.getItem(`${CACHE_PREFIX}${apiUrl}`);
    if (!raw) return null;
    return parseMenuResponse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveCachedMenu(apiUrl: string, items: PublicServiceMenuItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(`${CACHE_PREFIX}${apiUrl}`, JSON.stringify({ items }));
  } catch {
    // ignore storage quota errors
  }
}

export function clearCachedMenu(apiUrl: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.removeItem(`${CACHE_PREFIX}${apiUrl}`);
  } catch {
    // ignore storage errors
  }
}
