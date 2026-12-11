import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AlertTriangle, HelpCircle, Trash2, X } from "lucide-react";
import { FormEvent, ReactNode, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { IconTile, IconTileTone } from "./IconTile";
import { AdaptiveDialog, ModalSize, useIsMobileViewport } from "./Modal";

export type ConfirmDialogTone = "neutral" | "warning" | "danger";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onCancel?: () => void;
  title: string;
  description: string;
  tone?: ConfirmDialogTone;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  pending?: boolean;
  loading?: boolean;
  error?: string | null;
  nested?: boolean;
  onConfirm: () => void | Promise<void>;
}

const TONE_ICON_TILE: Record<ConfirmDialogTone, IconTileTone> = {
  neutral: "neutral",
  warning: "warning",
  danger: "danger",
};

export function ConfirmDialog({
  open,
  onOpenChange,
  onCancel,
  title,
  description,
  tone,
  confirmLabel = "Подтвердить",
  cancelLabel = "Отмена",
  destructive = false,
  pending,
  loading = false,
  error,
  nested = false,
  onConfirm,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobileViewport();
  const effectiveTone: ConfirmDialogTone = tone ?? (destructive ? "danger" : "neutral");
  const isPending = pending ?? loading;

  const handleClose = () => {
    if (isPending) return;
    onCancel?.();
    onOpenChange?.(false);
  };

  const Icon =
    effectiveTone === "danger"
      ? Trash2
      : effectiveTone === "warning"
        ? AlertTriangle
        : HelpCircle;

  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) handleClose();
        else onOpenChange?.(true);
      }}
      title={title}
      description={isMobile ? undefined : description}
      size="sm"
      hideHeader={!isMobile}
      nested={nested}
      role={effectiveTone === "neutral" ? "dialog" : "alertdialog"}
      initialFocusRef={cancelRef}
      preventClose={isPending}
      footer={
        isMobile ? (
          <>
            <Button
              ref={cancelRef}
              variant="secondary"
              disabled={isPending}
              onClick={handleClose}
              className="w-full"
            >
              {cancelLabel}
            </Button>
            <Button
              variant={effectiveTone === "danger" ? "destructive" : "primary"}
              loading={isPending}
              onClick={() => void onConfirm()}
              className="w-full"
            >
              {confirmLabel}
            </Button>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <Button
              ref={cancelRef}
              variant="secondary"
              disabled={isPending}
              onClick={handleClose}
              className="w-full"
            >
              {cancelLabel}
            </Button>
            <Button
              variant={effectiveTone === "danger" ? "destructive" : "primary"}
              loading={isPending}
              onClick={() => void onConfirm()}
              className="w-full"
            >
              {confirmLabel}
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        {isMobile ? (
          <div className="flex items-start gap-3.5 min-w-0">
            <IconTile
              tone={TONE_ICON_TILE[effectiveTone]}
              size="lg"
              className="w-11 h-11 rounded-[14px] shrink-0"
            >
              <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </IconTile>
            <DialogPrimitive.Description className="text-[14px] leading-[20px] text-[var(--secondary)] break-words pt-0.5 min-w-0 flex-1">
              {description}
            </DialogPrimitive.Description>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconTile
                tone={TONE_ICON_TILE[effectiveTone]}
                size="lg"
                className="w-12 h-12 rounded-[14px] shrink-0"
              >
                <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
              </IconTile>
              <div className="min-w-0 pt-0.5">
                <DialogPrimitive.Title className="text-[18px] leading-[24px] font-semibold text-[var(--text)] break-words">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1.5 text-[14px] leading-[20px] text-[var(--secondary)] break-words">
                  {description}
                </DialogPrimitive.Description>
              </div>
            </div>
            <DialogPrimitive.Close
              aria-label="Закрыть"
              disabled={isPending}
              className="w-11 h-11 md:w-8 md:h-8 -mr-1.5 -mt-1.5 md:m-0 rounded-full inline-flex items-center justify-center text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-[12px] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[var(--danger-soft)] px-3 py-2.5 text-[13px] leading-[18px] text-[var(--danger)] break-words"
          >
            {error}
          </div>
        )}
      </div>
    </AdaptiveDialog>
  );
}

export function DestructiveDialog(props: Omit<ConfirmDialogProps, "tone" | "destructive">) {
  return <ConfirmDialog {...props} tone="danger" />;
}

export interface FormDialogProps {
  open: boolean;
  title: string;
  description?: string;
  size?: ModalSize;
  children: ReactNode;
  dirty?: boolean;
  pending?: boolean;
  error?: string | null;
  submitLabel: string;
  cancelLabel?: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
}

export function FormDialog({
  open,
  title,
  description,
  size = "form",
  children,
  dirty = false,
  pending = false,
  error,
  submitLabel,
  cancelLabel = "Отмена",
  onClose,
  onSubmit,
}: FormDialogProps) {
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const formId = useId();

  const requestClose = () => {
    if (pending) return;
    if (dirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    onClose();
  };

  const formBody = (
    <form
      id={formId}
      onSubmit={(e) => {
        e.preventDefault();
        if (!pending) void onSubmit(e);
      }}
      className="space-y-4 min-w-0"
    >
      {children}
      {error && (
        <div
          role="alert"
          className="rounded-[12px] border border-[color-mix(in_srgb,var(--danger)_30%,transparent)] bg-[var(--danger-soft)] px-3 py-2.5 text-[13px] leading-[18px] text-[var(--danger)] break-words"
        >
          {error}
        </div>
      )}
    </form>
  );

  const formFooter = (
    <>
      <Button
        type="button"
        variant="secondary"
        disabled={pending}
        onClick={requestClose}
        className="w-full sm:w-auto"
      >
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        form={formId}
        variant="primary"
        loading={pending}
        className="w-full sm:w-auto"
      >
        {submitLabel}
      </Button>
    </>
  );

  return (
    <>
      <AdaptiveDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) requestClose();
        }}
        title={title}
        description={description}
        size={size}
        preventClose={pending}
        footer={formFooter}
      >
        {formBody}
      </AdaptiveDialog>

      <ConfirmDialog
        open={confirmDiscardOpen}
        nested
        tone="warning"
        title="Закрыть без сохранения?"
        description="Несохранённые изменения в форме будут потеряны."
        confirmLabel="Закрыть"
        cancelLabel="Продолжить редактирование"
        onCancel={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onClose();
        }}
      />
    </>
  );
}
