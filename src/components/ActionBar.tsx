import { MoreHorizontal } from "lucide-react";
import { ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";
import { ConfirmDialog } from "./ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { ActiveFilterChip, FilterPanel } from "./FilterPanel";
import { ResourceViewMode, ViewModeSwitcher } from "./ResourceCollection";

export interface ActionBarConfirm {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export interface ActionBarAction {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  danger?: boolean;
  confirm?: ActionBarConfirm;
}

export interface ActionBarFilterConfig {
  activeCount: number;
  chips?: ActiveFilterChip[];
  onReset?: () => void;
  onApply?: () => void;
  title?: string;
  content: ReactNode;
}

export interface ActionBarProps {
  primaryAction?: ActionBarAction;
  secondaryActions?: ActionBarAction[];
  overflowActions?: ActionBarAction[];
  bulkActions?: ActionBarAction[];
  selectedCount?: number;
  filters?: ActionBarFilterConfig;
  viewMode?: ResourceViewMode;
  onViewModeChange?: (mode: ResourceViewMode) => void;
  sticky?: boolean;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  className?: string;
}

export function ActionBar({
  primaryAction,
  secondaryActions = [],
  overflowActions = [],
  bulkActions = [],
  selectedCount = 0,
  filters,
  viewMode,
  onViewModeChange,
  sticky = false,
  leftSlot,
  rightSlot,
  className,
}: ActionBarProps) {
  const [pendingConfirm, setPendingConfirm] = useState<ActionBarAction | null>(null);

  const triggerAction = (action: ActionBarAction) => {
    if (action.confirm) {
      setPendingConfirm(action);
      return;
    }
    action.onClick();
  };

  const hasBulk = selectedCount > 0 && bulkActions.length > 0;

  return (
    <>
      <div
        role="toolbar"
        aria-label="Панель действий"
        className={cn(
          "orb-card orb:!rounded-[var(--card-radius)] orb:!px-3 orb:!py-2.5 orb:flex orb:flex-wrap orb:items-center orb:justify-between orb:gap-2 orb:min-w-0",
          sticky && "orb:sticky orb:top-[var(--page-padding-top)] orb:z-[var(--z-sticky)]",
          className,
        )}
      >
        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:min-w-0">
          {hasBulk ? (
            <>
              <span className="orb:text-[13px] orb:font-medium orb:text-[var(--accent-ink)] orb:bg-[var(--accent-soft)] orb:px-2.5 orb:py-1 orb:rounded-[var(--r-sm)] tabular-nums">
                Выбрано: {selectedCount}
              </span>
              {bulkActions.map((action) => (
                <Button
                  key={action.id}
                  variant={action.danger ? "danger" : "secondary"}
                  disabled={action.disabled}
                  loading={action.loading}
                  onClick={() => triggerAction(action)}
                >
                  {action.icon}
                  <span>{action.label}</span>
                </Button>
              ))}
            </>
          ) : (
            <>
              {filters && (
                <FilterPanel
                  activeCount={filters.activeCount}
                  chips={filters.chips}
                  onReset={filters.onReset}
                  onApply={filters.onApply}
                  title={filters.title}
                >
                  {filters.content}
                </FilterPanel>
              )}
              {leftSlot}
            </>
          )}
        </div>

        <div className="orb:flex orb:flex-wrap orb:items-center orb:gap-2 orb:shrink-0">
          {rightSlot}
          {viewMode && onViewModeChange && (
            <ViewModeSwitcher value={viewMode} onChange={onViewModeChange} />
          )}
          {secondaryActions.map((action) => (
            <Button
              key={action.id}
              variant={action.danger ? "danger" : "outline"}
              disabled={action.disabled}
              loading={action.loading}
              onClick={() => triggerAction(action)}
              className="orb:hidden orb:sm:inline-flex"
            >
              {action.icon}
              <span>{action.label}</span>
            </Button>
          ))}
          {(overflowActions.length > 0 || secondaryActions.length > 0) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  aria-label="Дополнительные действия"
                  className={cn(overflowActions.length === 0 && "orb:sm:hidden")}
                >
                  <MoreHorizontal className="orb:w-4 orb:h-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {secondaryActions.map((action) => (
                  <DropdownMenuItem
                    key={action.id}
                    disabled={action.disabled}
                    className={cn("orb:sm:hidden", action.danger && "orb:text-[var(--danger)]")}
                    onSelect={() => triggerAction(action)}
                  >
                    {action.label}
                  </DropdownMenuItem>
                ))}
                {overflowActions.map((action) => (
                  <DropdownMenuItem
                    key={action.id}
                    disabled={action.disabled}
                    className={action.danger ? "orb:text-[var(--danger)]" : undefined}
                    onSelect={() => triggerAction(action)}
                  >
                    {action.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {primaryAction && (
            <Button
              variant={primaryAction.danger ? "danger" : "primary"}
              disabled={primaryAction.disabled}
              loading={primaryAction.loading}
              onClick={() => triggerAction(primaryAction)}
            >
              {primaryAction.icon}
              <span>{primaryAction.label}</span>
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingConfirm)}
        onOpenChange={(open) => {
          if (!open) setPendingConfirm(null);
        }}
        title={pendingConfirm?.confirm?.title ?? "Подтвердить действие"}
        description={pendingConfirm?.confirm?.description ?? ""}
        confirmLabel={pendingConfirm?.confirm?.confirmLabel ?? pendingConfirm?.label ?? "Подтвердить"}
        cancelLabel={pendingConfirm?.confirm?.cancelLabel ?? "Отмена"}
        tone={pendingConfirm?.danger ? "danger" : "warning"}
        onConfirm={() => {
          pendingConfirm?.onClick();
          setPendingConfirm(null);
        }}
      />
    </>
  );
}
