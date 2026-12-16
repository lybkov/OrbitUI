import { Check, Copy, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { isValidElement, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Badge, type BadgeTone } from "./Badge";

export interface KeyValueItem {
  id?: string;
  label: string;
  value?: ReactNode;
  icon?: LucideIcon | ReactNode;
  copyValue?: string;
  secret?: boolean;
  href?: string;
  emptyText?: string;
  badge?: { label: string; tone?: BadgeTone };
}

export interface KeyValueGroup {
  id?: string;
  title?: string;
  items: readonly KeyValueItem[];
}

export interface KeyValueListProps {
  items?: readonly KeyValueItem[];
  groups?: readonly KeyValueGroup[];
  emptyText?: string;
  embedded?: boolean;
  onCopyError?: (error: Error) => void;
  className?: string;
}

function renderItemIcon(icon: KeyValueItem["icon"]) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === "function" || typeof icon === "object") {
    const Icon = icon as LucideIcon;
    return <Icon className="orb:w-4 orb:h-4 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />;
  }
  return null;
}

function KeyValueRow({
  item,
  defaultEmptyText,
  onCopyError,
}: {
  item: KeyValueItem;
  defaultEmptyText: string;
  onCopyError?: (error: Error) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const isEmpty = (item.value === undefined || item.value === null || item.value === "") && !item.badge;
  const emptyDisplay = item.emptyText ?? defaultEmptyText;
  const isSecretHidden = Boolean(item.secret && !revealed);
  const canCopy = Boolean(item.copyValue && !isEmpty && !isSecretHidden);

  const handleCopy = async () => {
    if (isSecretHidden) return;
    const text =
      item.copyValue ??
      (typeof item.value === "string" || typeof item.value === "number" ? String(item.value) : "");
    if (!text) return;
    setCopyError(false);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      setCopyError(true);
      onCopyError?.(err instanceof Error ? err : new Error("Failed to copy"));
      window.setTimeout(() => setCopyError(false), 2200);
    }
  };

  const renderValue = () => {
    if (isSecretHidden) {
      return <span className="orb:font-mono orb:tracking-wider orb:text-[var(--secondary)]">••••••••••••</span>;
    }
    if (item.badge) {
      return <Badge tone={item.badge.tone ?? "neutral"}>{item.badge.label}</Badge>;
    }
    if (isEmpty) {
      return <span className="orb:text-[var(--muted)]">{emptyDisplay}</span>;
    }
    if (item.href && typeof item.value === "string") {
      return (
        <a
          href={item.href}
          className="orb:text-[var(--accent-ink)] orb:underline orb:break-words"
        >
          {item.value}
        </a>
      );
    }
    return item.value;
  };

  return (
    <div className="orb:flex orb:flex-col orb:sm:flex-row orb:sm:items-center orb:sm:justify-between orb:gap-1.5 orb:sm:gap-4 orb:px-4 orb:py-2.5">
      <dt className="orb:flex orb:items-center orb:gap-2 orb:text-xs orb:font-medium orb:text-[var(--secondary)] orb:shrink-0 orb:sm:w-52">
        {renderItemIcon(item.icon)}
        <span>{item.label}</span>
      </dt>
      <dd className="orb:m-0 orb:flex orb:items-center orb:justify-between orb:sm:justify-end orb:gap-2 orb:min-w-0 orb:flex-1 orb:text-sm orb:text-[var(--text)] orb:break-words orb:[overflow-wrap:anywhere]">
        <span className="orb:min-w-0">{renderValue()}</span>
        {(item.secret || canCopy) && !isEmpty && (
          <span className="orb:inline-flex orb:items-center orb:gap-1 orb:shrink-0">
            {item.secret && (
              <button
                type="button"
                aria-label={revealed ? `Скрыть ${item.label}` : `Показать ${item.label}`}
                onClick={() => setRevealed((prev) => !prev)}
                className="orb:w-7 orb:h-7 orb:rounded-[8px] orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] hover:orb:text-[var(--text)] hover:orb:bg-[var(--input)] orb:cursor-pointer"
              >
                {revealed ? <EyeOff className="orb:w-3.5 orb:h-3.5" aria-hidden="true" /> : <Eye className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />}
              </button>
            )}
            {canCopy && (
              <button
                type="button"
                aria-label={copyError ? `Ошибка копирования ${item.label}` : copied ? "Скопировано" : `Копировать ${item.label}`}
                onClick={() => void handleCopy()}
                className={cn(
                  "orb:w-7 orb:h-7 orb:rounded-[8px] orb:inline-flex orb:items-center orb:justify-center hover:orb:bg-[var(--input)] orb:cursor-pointer",
                  copyError ? "orb:text-[var(--danger)]" : "orb:text-[var(--secondary)] hover:orb:text-[var(--text)]",
                )}
              >
                {copied ? <Check className="orb:w-3.5 orb:h-3.5 orb:text-[var(--success)]" aria-hidden="true" /> : <Copy className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />}
              </button>
            )}
          </span>
        )}
      </dd>
    </div>
  );
}

export function KeyValueList({
  items,
  groups,
  emptyText = "—",
  embedded = false,
  onCopyError,
  className,
}: KeyValueListProps) {
  const sections: readonly KeyValueGroup[] = groups ?? (items ? [{ items }] : []);

  return (
    <div className={cn("orb:flex orb:flex-col orb:gap-4", className)}>
      {sections.map((group, groupIdx) => (
        <section
          key={group.id ?? group.title ?? groupIdx}
          className={cn(
            "orb:overflow-hidden",
            !embedded && "orb:rounded-[14px] orb:border orb:border-[var(--border)] orb:bg-[var(--surface)]",
          )}
        >
          {group.title && (
            <header className="orb:px-4 orb:py-2.5 orb:border-b orb:border-[var(--divider)] orb:bg-[var(--input)] orb:text-xs orb:font-semibold orb:text-[var(--secondary)]">
              {group.title}
            </header>
          )}
          <dl className="orb:m-0 orb:divide-y orb:divide-[var(--divider)]">
            {group.items.map((item, itemIdx) => (
              <KeyValueRow
                key={item.id ?? `${item.label}-${itemIdx}`}
                item={item}
                defaultEmptyText={emptyText}
                onCopyError={onCopyError}
              />
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
