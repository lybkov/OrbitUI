import { Check, ChevronDown, ChevronUp, Copy, Eye, EyeOff } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type CodeLanguage =
  | "json"
  | "python"
  | "javascript"
  | "yaml"
  | "bash"
  | "sql"
  | "xml"
  | "text";

export interface CodeBlockProps {
  code?: string;
  value?: string;
  language?: CodeLanguage;
  filename?: string;
  copyable?: boolean;
  lineNumbers?: boolean;
  wrap?: boolean;
  singleLine?: boolean;
  collapsible?: boolean;
  maxCollapsedLines?: number;
  masked?: boolean;
  defaultRevealed?: boolean;
  onCopyError?: (error: Error) => void;
  className?: string;
}

const TOKEN_RULES: Record<CodeLanguage, RegExp | null> = {
  json: /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g,
  python: /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(def|class|return|import|from|as|if|elif|else|for|while|try|except|with|async|await|True|False|None|in|not|and|or)\b|(\b\d+(?:\.\d+)?\b)/g,
  javascript: /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|import|export|from|if|else|for|while|async|await|true|false|null|undefined|new|type|interface)\b|(\b\d+(?:\.\d+)?\b)/g,
  yaml: /(#.*$)|(^[\w.-]+(?=\s*:))|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(true|false|null)\b|(\b\d+(?:\.\d+)?\b)/g,
  bash: /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\$[A-Za-z_][A-Za-z0-9_]*)|\b(if|then|else|fi|for|do|done|export|echo|cd|npm|uv|docker|git)\b/g,
  sql: /(--.*$)|('(?:''|[^'])*')|\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|ON|AND|OR|NOT|NULL|AS|ORDER|BY|LIMIT|CREATE|TABLE)\b|(\b\d+(?:\.\d+)?\b)/gi,
  xml: /(&lt;!--[\s\S]*?--&gt;|<!--[\s\S]*?-->)|(<\/?[A-Za-z0-9_:-]+|\/?>)|([A-Za-z0-9_:-]+(?==))|("(?:\\.|[^"\\])*")/g,
  text: null,
};

function highlightLine(line: string, language: CodeLanguage): ReactNode {
  const regex = TOKEN_RULES[language];
  if (!regex) return line;
  regex.lastIndex = 0;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let toneClass = "orb:text-[var(--text)]";
    if (language === "json") {
      if (match[1]) toneClass = "orb:text-[var(--accent-ink)]";
      else if (match[2]) toneClass = "orb:text-[var(--success)]";
      else if (match[3]) toneClass = "orb:text-[var(--warning)]";
      else if (match[4]) toneClass = "orb:text-[var(--info)]";
    } else if (language === "xml") {
      if (match[1]) toneClass = "orb:text-[var(--muted)]";
      else if (match[2]) toneClass = "orb:text-[var(--accent-ink)]";
      else if (match[3]) toneClass = "orb:text-[var(--warning)]";
      else if (match[4]) toneClass = "orb:text-[var(--success)]";
    } else {
      if (match[1]) toneClass = "orb:text-[var(--muted)]";
      else if (match[2]) toneClass = "orb:text-[var(--success)]";
      else if (match[3]) toneClass = "orb:text-[var(--accent-ink)]";
      else if (match[4]) toneClass = "orb:text-[var(--info)]";
    }
    nodes.push(
      <span key={key++} className={toneClass}>
        {token}
      </span>,
    );
    lastIndex = regex.lastIndex;
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
  }
  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes.length > 0 ? nodes : line;
}

export function CodeBlock({
  code,
  value,
  language = "text",
  filename,
  copyable = true,
  lineNumbers = false,
  wrap = false,
  singleLine = false,
  collapsible = false,
  maxCollapsedLines = 10,
  masked = false,
  defaultRevealed = false,
  onCopyError,
  className,
}: CodeBlockProps) {
  const raw = code ?? value ?? "";
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [revealed, setRevealed] = useState(defaultRevealed);
  const [collapsed, setCollapsed] = useState(collapsible);

  const isSecretHidden = masked && !revealed;
  const canCopy = copyable && !isSecretHidden;
  const displayText = isSecretHidden ? "••••••••••••••••" : raw;
  const lines = singleLine ? [displayText.replace(/\r?\n/g, " ")] : displayText.split(/\r?\n/);
  const canCollapse = collapsible && !singleLine && lines.length > maxCollapsedLines;
  const visibleLines = canCollapse && collapsed ? lines.slice(0, maxCollapsedLines) : lines;

  const handleCopy = async () => {
    if (isSecretHidden) return;
    setCopyError(false);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      setCopyError(true);
      onCopyError?.(err instanceof Error ? err : new Error("Failed to copy"));
      window.setTimeout(() => setCopyError(false), 2200);
    }
  };

  if (singleLine) {
    return (
      <div
        className={cn(
          "orb:flex orb:items-center orb:justify-between orb:gap-2 orb:px-3 orb:py-2 orb:rounded-[12px] orb:border orb:border-[var(--border)] orb:bg-[var(--input)] orb:text-xs orb:font-mono orb:min-w-0",
          className,
        )}
      >
        <code className={cn("orb:min-w-0 orb:flex-1", wrap ? "orb:break-all" : "orb:truncate")}>
          {isSecretHidden ? "••••••••••••••••" : highlightLine(lines[0] ?? "", language)}
        </code>
        <div className="orb:flex orb:items-center orb:gap-1 orb:shrink-0">
          {masked && (
            <button
              type="button"
              aria-label={revealed ? "Скрыть значение" : "Показать значение"}
              onClick={() => setRevealed((prev) => !prev)}
              className="orb:w-7 orb:h-7 orb:rounded-[8px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] hover:orb:text-[var(--text)] hover:orb:bg-[var(--surface)] orb:cursor-pointer"
            >
              {revealed ? <EyeOff className="orb:w-3.5 orb:h-3.5" aria-hidden="true" /> : <Eye className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />}
            </button>
          )}
          {canCopy && (
            <button
              type="button"
              aria-label={copyError ? "Ошибка копирования" : copied ? "Скопировано" : "Копировать"}
              onClick={() => void handleCopy()}
              className={cn(
                "orb:inline-flex orb:items-center orb:gap-1 orb:px-2 orb:h-7 orb:rounded-[8px] orb:text-xs hover:orb:bg-[var(--surface)] orb:cursor-pointer",
                copyError ? "orb:text-[var(--danger)]" : "orb:text-[var(--secondary)] hover:orb:text-[var(--text)]",
              )}
            >
              {copied ? <Check className="orb:w-3.5 orb:h-3.5 orb:text-[var(--success)]" aria-hidden="true" /> : <Copy className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />}
              <span>{copyError ? "Ошибка" : copied ? "Скопировано" : "Копировать"}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const headerLabel = filename ?? (language !== "text" ? language.toUpperCase() : "CODE");

  return (
    <div
      className={cn(
        "orb:rounded-[12px] orb:border orb:border-[var(--border)] orb:bg-[var(--surface)] orb:overflow-hidden",
        className,
      )}
    >
      <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:px-3.5 orb:py-2 orb:border-b orb:border-[var(--divider)] orb:bg-[var(--input)]">
        <span className="orb:text-xs orb:font-medium orb:text-[var(--secondary)] orb:truncate">
          {headerLabel}
        </span>
        <div className="orb:flex orb:items-center orb:gap-1.5 orb:shrink-0">
          {masked && (
            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              className="orb:inline-flex orb:items-center orb:gap-1 orb:px-2 orb:h-7 orb:rounded-[8px] orb:text-xs orb:text-[var(--secondary)] hover:orb:text-[var(--text)] hover:orb:bg-[var(--surface)] orb:cursor-pointer"
            >
              {revealed ? <EyeOff className="orb:w-3.5 orb:h-3.5" aria-hidden="true" /> : <Eye className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />}
              <span>{revealed ? "Скрыть" : "Показать"}</span>
            </button>
          )}
          {canCopy && (
            <button
              type="button"
              onClick={() => void handleCopy()}
              className={cn(
                "orb:inline-flex orb:items-center orb:gap-1 orb:px-2 orb:h-7 orb:rounded-[8px] orb:text-xs hover:orb:bg-[var(--surface)] orb:cursor-pointer",
                copyError ? "orb:text-[var(--danger)]" : "orb:text-[var(--secondary)] hover:orb:text-[var(--text)]",
              )}
            >
              {copied ? <Check className="orb:w-3.5 orb:h-3.5 orb:text-[var(--success)]" aria-hidden="true" /> : <Copy className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />}
              <span>{copyError ? "Ошибка" : copied ? "Скопировано" : "Копировать"}</span>
            </button>
          )}
        </div>
      </div>

      <pre
        className={cn(
          "orb:m-0 orb:p-3.5 orb:text-xs orb:leading-relaxed orb:font-mono orb:overflow-auto orb:max-h-[420px]",
          wrap ? "orb:whitespace-pre-wrap orb:break-words" : "orb:whitespace-pre",
        )}
      >
        <code>
          {visibleLines.map((line, index) => (
            <span key={index} className="orb:block">
              {lineNumbers && (
                <span className="orb:inline-block orb:w-8 orb:pr-3 orb:text-right orb:select-none orb:text-[var(--muted)]">
                  {index + 1}
                </span>
              )}
              {isSecretHidden ? line : highlightLine(line, language)}
            </span>
          ))}
        </code>
      </pre>

      {canCollapse && (
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="orb:w-full orb:flex orb:items-center orb:justify-center orb:gap-1.5 orb:py-2 orb:text-xs orb:font-medium orb:text-[var(--secondary)] orb:border-t orb:border-[var(--divider)] orb:bg-[var(--input)] hover:orb:text-[var(--text)] orb:cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronDown className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              <span>Показать полностью ({lines.length} строк)</span>
            </>
          ) : (
            <>
              <ChevronUp className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              <span>Свернуть</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
