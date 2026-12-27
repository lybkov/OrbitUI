import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "./Button";

export interface UnsavedChangesBarProps {
  /** Whether the contextual bar is visible (e.g. form has unsaved changes). */
  open: boolean;
  /** Status message shown on the left side of the bar. */
  message?: string;
  /** Save button label. */
  saveLabel?: string;
  /** Discard/cancel button label. */
  discardLabel?: string;
  /** True while save request is in flight; disables actions and shows spinner. */
  saving?: boolean;
  /** Additional disabled guard for actions. */
  disabled?: boolean;
  /** Called when the user clicks Save. */
  onSave: () => void;
  /** Called when the user clicks Discard/Cancel. */
  onDiscard?: () => void;
  /** Optional extra actions rendered before primary buttons. */
  extraActions?: ReactNode;
  className?: string;
}

/**
 * Sticky Liquid Glass contextual bar for unsaved settings/form changes.
 * Stays within the AppShell workspace without overlapping the desktop sidebar
 * or mobile bottom navigation.
 */
export function UnsavedChangesBar({
  open,
  message = "Есть несохранённые изменения",
  saveLabel = "Сохранить",
  discardLabel = "Отменить",
  saving = false,
  disabled = false,
  onSave,
  onDiscard,
  extraActions,
  className,
}: UnsavedChangesBarProps) {
  if (!open) return null;

  const isBusy = saving || disabled;

  return (
    <div
      role="region"
      aria-label={message}
      aria-live="polite"
      data-unsaved-changes-bar="true"
      className={cn(
        "glass orb:sticky orb:bottom-[calc(80px+env(safe-area-inset-bottom,0px))] orb:md:bottom-4 orb:z-[var(--z-sticky)] orb:mt-4 orb:rounded-[18px] orb:px-4 orb:py-3 orb:flex orb:flex-col orb:sm:flex-row orb:sm:items-center orb:sm:justify-between orb:gap-3 orb:animate-[orb-modal-in_180ms_var(--ease)]",
        className,
      )}
    >
      <div className="orb:flex orb:items-center orb:gap-2.5 orb:min-w-0">
        <span
          aria-hidden="true"
          className="orb:w-2 orb:h-2 orb:rounded-full orb:bg-[var(--warning)] orb:shrink-0"
        />
        <span className="orb:text-[13px] orb:leading-[18px] orb:font-medium orb:text-[var(--text)] orb:truncate">
          {message}
        </span>
      </div>
      <div className="orb:flex orb:flex-wrap orb:items-center orb:justify-end orb:gap-2 orb:shrink-0">
        {extraActions}
        {onDiscard ? (
          <Button
            variant="secondary"
            disabled={isBusy}
            onClick={onDiscard}
            className="orb:flex-1 orb:sm:flex-initial"
          >
            {discardLabel}
          </Button>
        ) : null}
        <Button
          variant="primary"
          loading={saving}
          disabled={isBusy}
          onClick={onSave}
          className="orb:flex-1 orb:sm:flex-initial"
        >
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
