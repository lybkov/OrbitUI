import { Fragment, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SafeMarkdownProps {
  content: string;
  allowedProtocols?: readonly string[];
  externalLinksNewTab?: boolean;
  maxLength?: number;
  className?: string;
}

const DEFAULT_PROTOCOLS = ["https:", "http:", "mailto:"] as const;

export function sanitizeMarkdownUrl(
  rawUrl: string,
  allowedProtocols: readonly string[] = DEFAULT_PROTOCOLS,
): string | null {
  if (!rawUrl) return null;
  // Strip ASCII control chars and whitespace to prevent obfuscated javascript: / data:
  // eslint-disable-next-line no-control-regex
  const cleaned = rawUrl.replace(/[\u0000-\u001f\u007f\s]+/g, "").trim();
  if (!cleaned) return null;
  if (/^(\/(?!\/)|#)/.test(cleaned)) return cleaned;
  try {
    const parsed = new URL(cleaned);
    return allowedProtocols.includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

const INLINE_TOKEN_RE =
  /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~)/g;

function renderInline(
  text: string,
  allowedProtocols: readonly string[],
  externalLinksNewTab: boolean,
  keyPrefix: string,
): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let idx = 0;
  INLINE_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_TOKEN_RE.exec(text)) !== null) {
    if (match.index > last) {
      out.push(text.slice(last, match.index));
    }
    const token = match[0];
    const k = `${keyPrefix}-${idx++}`;

    if (token.startsWith("![")) {
      const split = token.indexOf("](");
      const alt = token.slice(2, split);
      // Do not auto-load external images to prevent tracking pixels / uncontrolled requests
      out.push(
        <span
          key={k}
          className="orb:inline-block orb:px-1.5 orb:py-0.5 orb:rounded orb:bg-[var(--raised)] orb:text-[var(--muted)] orb:text-[12px]"
        >
          {alt ? `[Изображение: ${alt}]` : "[Изображение]"}
        </span>,
      );
    } else if (token.startsWith("[")) {
      const split = token.indexOf("](");
      const label = token.slice(1, split);
      const rawUrl = token.slice(split + 2, -1);
      const safeUrl = sanitizeMarkdownUrl(rawUrl, allowedProtocols);
      if (safeUrl) {
        const isExternal = /^https?:/i.test(safeUrl);
        out.push(
          <a
            key={k}
            href={safeUrl}
            target={isExternal && externalLinksNewTab ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer nofollow" : undefined}
            className="orb:text-[var(--accent-ink)] orb:underline orb:underline-offset-2 orb:hover:decoration-2"
          >
            {label}
          </a>,
        );
      } else {
        out.push(
          <span key={k} className="orb:text-[var(--muted)] orb:line-through">
            {label}
          </span>,
        );
      }
    } else if (token.startsWith("`")) {
      out.push(
        <code
          key={k}
          className="orb:font-mono orb:text-[12px] orb:px-1.5 orb:py-0.5 orb:rounded orb:bg-[var(--input)] orb:border orb:border-[var(--border)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**")) {
      out.push(<strong key={k}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*")) {
      out.push(<em key={k}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith("~~")) {
      out.push(<del key={k}>{token.slice(2, -2)}</del>);
    }
    last = INLINE_TOKEN_RE.lastIndex;
  }

  if (last < text.length) {
    out.push(text.slice(last));
  }
  return out;
}

function parseTableCells(line: string): string[] {
  return line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
}

export function SafeMarkdown({
  content,
  allowedProtocols = DEFAULT_PROTOCOLS,
  externalLinksNewTab = true,
  maxLength = 100_000,
  className,
}: SafeMarkdownProps) {
  const safeText = content.length > maxLength ? content.slice(0, maxLength) : content;
  const lines = safeText.split(/\r?\n/);
  const blocks: ReactNode[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";

    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      blocks.push(
        <pre
          key={`b-${i}`}
          className="orb:my-2 orb:p-3 orb:rounded-[var(--r-sm)] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:overflow-x-auto orb:font-mono orb:text-[12px]"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1]?.length ?? 1;
      const body = renderInline(headingMatch[2] ?? "", allowedProtocols, externalLinksNewTab, `h-${i}`);
      const Tag = (`h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6");
      const sizeClass =
        level === 1
          ? "orb:text-[20px] orb:font-bold"
          : level === 2
            ? "orb:text-[17px] orb:font-semibold"
            : "orb:text-[15px] orb:font-semibold";
      blocks.push(
        <Tag key={`b-${i}`} className={cn("orb:mt-3 orb:mb-1.5 orb:text-[var(--heading)]", sizeClass)}>
          {body}
        </Tag>,
      );
      continue;
    }

    if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
      blocks.push(<hr key={`b-${i}`} className="orb:my-3 orb:border-0 orb:border-t orb:border-[var(--divider)]" />);
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("> ")) {
        quoteLines.push((lines[i] ?? "").slice(2));
        i += 1;
      }
      i -= 1;
      blocks.push(
        <blockquote
          key={`b-${i}`}
          className="orb:my-2 orb:pl-3 orb:py-1 orb:border-l-[3px] orb:border-[var(--accent)] orb:bg-[var(--raised)] orb:text-[var(--secondary)] orb:rounded-r-[var(--r-sm)]"
        >
          {quoteLines.map((ql, qi) => (
            <Fragment key={qi}>
              {qi > 0 && <br />}
              {renderInline(ql, allowedProtocols, externalLinksNewTab, `q-${i}-${qi}`)}
            </Fragment>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^[-*]\s+/, ""));
        i += 1;
      }
      i -= 1;
      blocks.push(
        <ul key={`b-${i}`} className="orb:my-2 orb:pl-5 orb:list-disc orb:space-y-1">
          {items.map((item, li) => (
            <li key={li}>{renderInline(item, allowedProtocols, externalLinksNewTab, `ul-${i}-${li}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      i -= 1;
      blocks.push(
        <ol key={`b-${i}`} className="orb:my-2 orb:pl-5 orb:list-decimal orb:space-y-1">
          {items.map((item, li) => (
            <li key={li}>{renderInline(item, allowedProtocols, externalLinksNewTab, `ol-${i}-${li}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      /^\|?[\s\-:|]+\|?$/.test(lines[i + 1] ?? "")
    ) {
      const headers = parseTableCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").includes("|")) {
        rows.push(parseTableCells(lines[i] ?? ""));
        i += 1;
      }
      i -= 1;
      blocks.push(
        <div key={`b-${i}`} className="orb:my-2 orb:overflow-x-auto">
          <table className="orb:w-full orb:border-collapse orb:text-[13px]">
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th
                    key={hi}
                    className="orb:border orb:border-[var(--border)] orb:bg-[var(--raised)] orb:px-2.5 orb:py-1.5 orb:text-left orb:font-semibold"
                  >
                    {renderInline(h, allowedProtocols, externalLinksNewTab, `th-${i}-${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="orb:border orb:border-[var(--border)] orb:px-2.5 orb:py-1.5">
                      {renderInline(cell, allowedProtocols, externalLinksNewTab, `td-${i}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (line.trim()) {
      blocks.push(
        <p key={`b-${i}`} className="orb:my-1.5">
          {renderInline(line, allowedProtocols, externalLinksNewTab, `p-${i}`)}
        </p>,
      );
    }
  }

  return (
    <div
      className={cn(
        "orb:text-[14px] orb:leading-[1.6] orb:text-[var(--text)] orb:[overflow-wrap:anywhere] orb:[word-break:break-word]",
        className,
      )}
    >
      {blocks}
    </div>
  );
}
