import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SortableItemData {
  id: string;
}

export interface SortableListProps<T extends SortableItemData> {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  className?: string;
}

function SortableRow({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "orb:flex orb:items-center orb:gap-3 orb:rounded-[14px] orb:border orb:border-[var(--border)] orb:bg-[var(--raised)] orb:px-3 orb:py-2.5 orb:transition-shadow",
        isDragging && "orb:shadow-lg orb:opacity-90 orb:z-10",
      )}
    >
      <button
        type="button"
        aria-label="Переместить"
        className="orb:p-1 orb:rounded-md orb:text-[var(--muted)] orb:hover:text-[var(--text)] orb:hover:bg-[var(--input)] orb:cursor-grab orb:active:cursor-grabbing orb:shrink-0"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
      <div className="orb:flex-1 orb:min-w-0">{children}</div>
    </div>
  );
}

export function SortableList<T extends SortableItemData>({
  items,
  onReorder,
  renderItem,
  className,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === String(active.id));
    const newIndex = items.findIndex((i) => i.id === String(over.id));
    if (oldIndex !== -1 && newIndex !== -1) {
      onReorder(arrayMove(items, oldIndex, newIndex));
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className={cn("orb:space-y-2", className)}>
          {items.map((item, idx) => (
            <SortableRow key={item.id} id={item.id}>
              {renderItem(item, idx)}
            </SortableRow>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
