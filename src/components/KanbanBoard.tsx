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
    <div className={cn("orb:grid orb:grid-cols-1 orb:md:grid-cols-3 orb:gap-4 orb:items-start", className)}>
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
          className="orb:rounded-[20px] orb:bg-[var(--surface)] orb:border orb:border-[var(--border)] orb:p-3.5 orb:space-y-3"
        >
          <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:px-1">
            <div className="orb:flex orb:items-center orb:gap-2 orb:min-w-0">
              <h3 className="orb:text-[14px] orb:font-semibold orb:text-[var(--heading)] orb:truncate">
                {col.title}
              </h3>
              <Badge tone="neutral">{col.items.length}</Badge>
            </div>
            {onAddCard && (
              <button
                type="button"
                aria-label={`Добавить в ${col.title}`}
                onClick={() => onAddCard(col.id)}
                className="orb:w-7 orb:h-7 orb:rounded-[8px] orb:inline-grid orb:place-items-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer"
              >
                <Plus className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="orb:space-y-2.5">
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
                  "orb:rounded-[14px] orb:bg-[var(--raised)] orb:border orb:border-[var(--border)] orb:p-3 orb:space-y-2 orb:transition-colors",
                  (onCardClick || onMoveCard) && "orb:cursor-pointer orb:hover:border-[var(--accent)]/40",
                )}
              >
                <div className="orb:flex orb:items-start orb:justify-between orb:gap-2">
                  <p className="orb:text-[14px] orb:leading-[19px] orb:font-medium orb:text-[var(--heading)]">
                    {item.title}
                  </p>
                  {item.tag && <Badge tone={item.tagTone ?? "accent"}>{item.tag}</Badge>}
                </div>
                {item.description && (
                  <p className="orb:text-[12px] orb:leading-[17px] orb:text-[var(--secondary)] orb:line-clamp-2">
                    {item.description}
                  </p>
                )}
                {(item.assignee || item.meta) && (
                  <div className="orb:flex orb:items-center orb:justify-between orb:gap-2 orb:pt-1 orb:text-[11px] orb:text-[var(--muted)]">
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
