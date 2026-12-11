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
              className="orb:w-full"
            >
              {cancelLabel}
            </Button>
            <Button
              variant={effectiveTone === "danger" ? "destructive" : "primary"}
              loading={isPending}
              onClick={() => void onConfirm()}
              className="orb:w-full"
            >
              {confirmLabel}
            </Button>
          </>
        ) : (
          <div className="orb:grid orb:grid-cols-1 orb:sm:grid-cols-2 orb:gap-3 orb:w-full">
            <Button
              ref={cancelRef}
              variant="secondary"
              disabled={isPending}
              onClick={handleClose}
              className="orb:w-full"
            >
              {cancelLabel}
            </Button>
            <Button
              variant={effectiveTone === "danger" ? "destructive" : "primary"}
              loading={isPending}
              onClick={() => void onConfirm()}
              className="orb:w-full"
            >
              {confirmLabel}
            </Button>
          </div>
        )
      }
    >
      <div className="orb:space-y-4">
        {isMobile ? (
          <div className="orb:flex orb:items-start orb:gap-3.5 orb:min-w-0">
            <IconTile
              tone={TONE_ICON_TILE[effectiveTone]}
              size="lg"
              className="orb:w-11 orb:h-11 orb:rounded-[14px] orb:shrink-0"
            >
              <Icon className="orb:w-5 orb:h-5" strokeWidth={1.75} aria-hidden="true" />
            </IconTile>
            <DialogPrimitive.Description className="orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)] orb:break-words orb:pt-0.5 orb:min-w-0 orb:flex-1">
              {description}
            </DialogPrimitive.Description>
          </div>
        ) : (
          <div className="orb:flex orb:items-start orb:justify-between orb:gap-3">
            <div className="orb:flex orb:items-start orb:gap-3.5 orb:min-w-0">
              <IconTile
                tone={TONE_ICON_TILE[effectiveTone]}
                size="lg"
                className="orb:w-12 orb:h-12 orb:rounded-[14px] orb:shrink-0"
              >
                <Icon className="orb:w-6 orb:h-6" strokeWidth={1.75} aria-hidden="true" />
              </IconTile>
              <div className="orb:min-w-0 orb:pt-0.5">
                <DialogPrimitive.Title className="orb:text-[18px] orb:leading-[24px] orb:font-semibold orb:text-[var(--text)] orb:break-words">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="orb:mt-1.5 orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)] orb:break-words">
                  {description}
                </DialogPrimitive.Description>
              </div>
            </div>
            <DialogPrimitive.Close
              aria-label="Закрыть"
              disabled={isPending}
              className="orb:w-11 orb:h-11 orb:md:w-8 orb:md:h-8 orb:-mr-1.5 orb:-mt-1.5 orb:md:m-0 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer orb:shrink-0 orb:disabled:opacity-50 orb:disabled:cursor-not-allowed"
            >
              <X className="orb:w-4 orb:h-4" strokeWidth={1.75} aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="orb:rounded-[12px] orb:border orb:border-[color-mix(in_srgb,var(--danger)_30%,transparent)] orb:bg-[var(--danger-soft)] orb:px-3 orb:py-2.5 orb:text-[13px] orb:leading-[18px] orb:text-[var(--danger)] orb:break-words"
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
      className="orb:space-y-4 orb:min-w-0"
    >
      {children}
      {error && (
        <div
          role="alert"
          className="orb:rounded-[12px] orb:border orb:border-[color-mix(in_srgb,var(--danger)_30%,transparent)] orb:bg-[var(--danger-soft)] orb:px-3 orb:py-2.5 orb:text-[13px] orb:leading-[18px] orb:text-[var(--danger)] orb:break-words"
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
        className="orb:w-full orb:sm:w-auto"
      >
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        form={formId}
        variant="primary"
        loading={pending}
        className="orb:w-full orb:sm:w-auto"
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
