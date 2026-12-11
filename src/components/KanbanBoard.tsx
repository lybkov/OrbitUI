import { Plus } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Badge, BadgeTone } from "./Badge";

export interface KanbanCardItem {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  tagTone?: BadgeTone;
  assignee?: string;
  meta?: ReactNode;
}

export interface KanbanColumn {
  id: string;
  title: string;
  items: KanbanCardItem[];
}

export interface KanbanBoardProps {
  columns: KanbanColumn[];
  onCardClick?: (item: KanbanCardItem, columnId: string) => void;
  onAddCard?: (columnId: string) => void;
  onMoveCard?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  className?: string;
}

export function KanbanBoard({
  columns,
  onCardClick,
  onAddCard,
  onMoveCard,
  className,
}: KanbanBoardProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-4 items-start", className)}>
      {columns.map((col) => (
        <div
          key={col.id}
          onDragOver={(e) => {
            if (onMoveCard) e.preventDefault();
          }}
          onDrop={(e) => {
            if (!onMoveCard) return;
            e.preventDefault();
            const raw = e.dataTransfer.getData("application/x-orbit-kanban");
            if (!raw) return;
            try {
              const { cardId, fromColumnId } = JSON.parse(raw) as {
                cardId: string;
                fromColumnId: string;
              };
              if (cardId && fromColumnId && fromColumnId !== col.id) {
                onMoveCard(cardId, fromColumnId, col.id);
              }
            } catch {
              // ignore invalid payload
            }
          }}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--border)] p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-[14px] font-semibold text-[var(--heading)] truncate">
                {col.title}
              </h3>
              <Badge tone="neutral">{col.items.length}</Badge>
            </div>
            {onAddCard && (
              <button
                type="button"
                aria-label={`Добавить в ${col.title}`}
                onClick={() => onAddCard(col.id)}
                className="w-7 h-7 rounded-[8px] inline-grid place-items-center text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {col.items.map((item) => (
              <div
                key={item.id}
                draggable={Boolean(onMoveCard)}
                onDragStart={(e) => {
                  e.dataTransfer.setData(
                    "application/x-orbit-kanban",
                    JSON.stringify({ cardId: item.id, fromColumnId: col.id }),
                  );
                }}
                onClick={() => onCardClick?.(item, col.id)}
                className={cn(
                  "rounded-[14px] bg-[var(--raised)] border border-[var(--border)] p-3 space-y-2 transition-colors",
                  (onCardClick || onMoveCard) && "cursor-pointer hover:border-[var(--accent)]/40",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[14px] leading-[19px] font-medium text-[var(--heading)]">
                    {item.title}
                  </p>
                  {item.tag && <Badge tone={item.tagTone ?? "accent"}>{item.tag}</Badge>}
                </div>
                {item.description && (
                  <p className="text-[12px] leading-[17px] text-[var(--secondary)] line-clamp-2">
                    {item.description}
                  </p>
                )}
                {(item.assignee || item.meta) && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[var(--muted)]">
                    <span>{item.assignee}</span>
                    {item.meta}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
