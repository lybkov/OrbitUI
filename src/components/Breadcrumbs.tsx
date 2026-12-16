import { ChevronRight, MoreHorizontal, type LucideIcon } from "lucide-react";
import { isValidElement, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface BreadcrumbItem {
  id?: string;
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: LucideIcon | ReactNode;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  maxItems?: number;
  ariaLabel?: string;
  className?: string;
}

function renderIcon(icon: BreadcrumbItem["icon"]) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  if (typeof icon === "function" || typeof icon === "object") {
    const Icon = icon as LucideIcon;
    return <Icon className="orb:w-3.5 orb:h-3.5 orb:shrink-0" aria-hidden="true" />;
  }
  return null;
}

export function Breadcrumbs({
  items,
  maxItems = 4,
  ariaLabel = "Навигационная цепочка",
  className,
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false);
  const [widthCollapsedCount, setWidthCollapsedCount] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    setWidthCollapsedCount(0);
  }, [items.length, expanded]);

  useLayoutEffect(() => {
    if (expanded || items.length <= 2) return;
    const el = listRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (el.scrollWidth > el.clientWidth + 1 && widthCollapsedCount < items.length - 2) {
        setWidthCollapsedCount((prev) => Math.min(items.length - 2, prev + 1));
      }
    };

    checkOverflow();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, items.length, widthCollapsedCount]);

  if (items.length === 0) return null;

  const countLimitCollapsed =
    !expanded && maxItems >= 2 && items.length > maxItems ? items.length - maxItems : 0;
  const hiddenCount = expanded ? 0 : Math.max(countLimitCollapsed, widthCollapsedCount);

  const visibleItems: Array<{ kind: "item"; item: BreadcrumbItem; isLast: boolean } | { kind: "ellipsis" }> = [];

  if (hiddenCount > 0 && items[0]) {
    visibleItems.push({ kind: "item", item: items[0], isLast: false });
    visibleItems.push({ kind: "ellipsis" });
    const tailStart = Math.min(items.length - 1, 1 + hiddenCount);
    const tail = items.slice(tailStart);
    tail.forEach((item, idx) => {
      visibleItems.push({ kind: "item", item, isLast: idx === tail.length - 1 });
    });
  } else {
    items.forEach((item, idx) => {
      visibleItems.push({ kind: "item", item, isLast: idx === items.length - 1 });
    });
  }

  return (
    <nav aria-label={ariaLabel} className={cn("orb:text-xs orb:text-[var(--secondary)] orb:min-w-0", className)}>
      <ol
        ref={listRef}
        className="orb:flex orb:flex-nowrap orb:items-center orb:gap-1.5 orb:list-none orb:m-0 orb:p-0 orb:overflow-hidden"
      >
        {visibleItems.map((entry, idx) => (
          <li
            key={entry.kind === "ellipsis" ? "ellipsis" : entry.item.id ?? `${entry.item.label}-${idx}`}
            className="orb:inline-flex orb:items-center orb:gap-1.5 orb:min-w-0 orb:shrink-0"
          >
            {idx > 0 && (
              <ChevronRight className="orb:w-3.5 orb:h-3.5 orb:text-[var(--muted)] orb:shrink-0" aria-hidden="true" />
            )}
            {entry.kind === "ellipsis" ? (
              <button
                type="button"
                aria-label="Показать скрытые разделы"
                onClick={() => setExpanded(true)}
                className="orb:inline-flex orb:items-center orb:justify-center orb:px-1.5 orb:py-0.5 orb:rounded-[6px] orb:text-[var(--secondary)] hover:orb:bg-[var(--input)] hover:orb:text-[var(--text)] orb:cursor-pointer"
              >
                <MoreHorizontal className="orb:w-3.5 orb:h-3.5" aria-hidden="true" />
              </button>
            ) : entry.isLast ? (
              <span
                aria-current="page"
                className="orb:inline-flex orb:items-center orb:gap-1.5 orb:font-medium orb:text-[var(--text)] orb:truncate"
              >
                {renderIcon(entry.item.icon)}
                <span className="orb:truncate">{entry.item.label}</span>
              </span>
            ) : entry.item.href ? (
              <a
                href={entry.item.href}
                onClick={(event) => {
                  if (entry.item.onClick) {
                    event.preventDefault();
                    entry.item.onClick();
                  }
                }}
                className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-[var(--secondary)] orb:no-underline hover:orb:text-[var(--text)] orb:rounded-[6px] orb:px-1 orb:py-0.5 hover:orb:bg-[var(--input)] orb:transition-colors"
              >
                {renderIcon(entry.item.icon)}
                <span className="orb:truncate">{entry.item.label}</span>
              </a>
            ) : entry.item.onClick ? (
              <button
                type="button"
                onClick={entry.item.onClick}
                className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-[var(--secondary)] hover:orb:text-[var(--text)] orb:rounded-[6px] orb:px-1 orb:py-0.5 hover:orb:bg-[var(--input)] orb:transition-colors orb:cursor-pointer"
              >
                {renderIcon(entry.item.icon)}
                <span className="orb:truncate">{entry.item.label}</span>
              </button>
            ) : (
              <span className="orb:inline-flex orb:items-center orb:gap-1.5 orb:text-[var(--secondary)]">
                {renderIcon(entry.item.icon)}
                <span className="orb:truncate">{entry.item.label}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
