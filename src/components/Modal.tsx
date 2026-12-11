import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { CSSProperties, ReactNode, RefObject, useEffect, useState } from "react";
import { cn } from "../lib/cn";
import { useScrollLock } from "../lib/scrollLock";

export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767px)").matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export type ModalSize = "sm" | "form" | "md" | "lg" | "xl";

const MODAL_WIDTHS: Record<ModalSize, string> = {
  sm: "420px",
  form: "480px",
  md: "560px",
  lg: "720px",
  xl: "960px",
};

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: ModalSize;
  footer?: ReactNode;
  children: ReactNode;
  preventClose?: boolean;
  hideHeader?: boolean;
  nested?: boolean;
  role?: "dialog" | "alertdialog";
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  footer,
  children,
  preventClose = false,
  hideHeader = false,
  nested = false,
  role = "dialog",
  initialFocusRef,
  className,
}: ModalProps) {
  useScrollLock(open);
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (preventClose && !next) return;
        onOpenChange(next);
      }}
      modal
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn("modal-overlay", nested && "!z-[calc(var(--z-scrim)+20)]")}
        />
        <div className={cn("modal-positioner", nested && "!z-[calc(var(--z-dialog)+20)]")}>
          <DialogPrimitive.Content
            role={role}
            data-modal="true"
            style={{ "--modal-width": MODAL_WIDTHS[size] } as CSSProperties}
            onOpenAutoFocus={(e) => {
              if (initialFocusRef?.current) {
                e.preventDefault();
                initialFocusRef.current.focus();
              }
            }}
            onEscapeKeyDown={(e) => {
              if (preventClose) e.preventDefault();
            }}
            onPointerDownOutside={(e) => {
              if (preventClose) e.preventDefault();
            }}
            className={cn("modal-panel", className)}
          >
            {!hideHeader && (
              <div className="modal-header flex items-start justify-between gap-3 pb-4 sm:pb-6">
                <div className="min-w-0 flex-1">
                  <DialogPrimitive.Title className="text-[20px] leading-[26px] sm:text-[22px] sm:leading-[28px] font-semibold text-[var(--text)] break-words">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className="mt-1.5 text-[14px] leading-[20px] text-[var(--secondary)] break-words">
                      {description}
                    </DialogPrimitive.Description>
                  )}
                </div>
                <DialogPrimitive.Close
                  aria-label="Закрыть"
                  disabled={preventClose}
                  className="w-11 h-11 md:w-8 md:h-8 -mr-1.5 -mt-1.5 md:m-0 rounded-full inline-flex items-center justify-center text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>
            )}

            <div className="modal-body orb-scrollbar flex-1 min-h-0">{children}</div>

            {footer && (
              <div className="modal-footer pt-4 sm:pt-6 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2.5 sm:gap-3">
                {footer}
              </div>
            )}
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
  preventClose?: boolean;
  nested?: boolean;
  role?: "dialog" | "alertdialog";
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
}

export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
  preventClose = false,
  nested = false,
  role = "dialog",
  initialFocusRef,
  className,
}: BottomSheetProps) {
  useScrollLock(open);
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (preventClose && !next) return;
        onOpenChange(next);
      }}
      modal
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn("modal-overlay", nested && "!z-[calc(var(--z-scrim)+20)]")}
        />
        <div
          className={cn(
            "fixed inset-x-0 bottom-0 flex justify-center pointer-events-none px-0 sm:px-3",
            nested ? "z-[calc(var(--z-dialog)+20)]" : "z-[var(--z-dialog)]",
          )}
        >
          <DialogPrimitive.Content
            role={role}
            data-bottom-sheet="true"
            onOpenAutoFocus={(e) => {
              if (initialFocusRef?.current) {
                e.preventDefault();
                initialFocusRef.current.focus();
              }
            }}
            onEscapeKeyDown={(e) => {
              if (preventClose) e.preventDefault();
            }}
            onPointerDownOutside={(e) => {
              if (preventClose) e.preventDefault();
            }}
            className={cn(
              "box-border pointer-events-auto w-full max-w-[560px] rounded-t-[22px] border border-b-0 border-[var(--modal-border)] bg-[var(--modal-fallback)] shadow-xl p-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))] max-h-[calc(100dvh-env(safe-area-inset-top,0px)-12px)] flex flex-col min-w-0",
              className,
            )}
          >
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[var(--border)] shrink-0" aria-hidden="true" />
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--divider)] shrink-0">
              <div className="min-w-0 flex-1">
                <DialogPrimitive.Title className="text-[18px] leading-[24px] font-semibold text-[var(--text)] break-words">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="mt-1 text-[13px] leading-[18px] text-[var(--secondary)] break-words">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              <DialogPrimitive.Close
                aria-label="Закрыть"
                disabled={preventClose}
                className="w-[44px] h-[44px] md:w-8 md:h-8 -mr-1.5 -mt-1.5 md:m-0 rounded-full inline-flex items-center justify-center text-[var(--secondary)] hover:bg-[var(--input)] hover:text-[var(--text)] transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>
            <div className="py-3 overflow-y-auto orb-scrollbar flex-1 min-h-0 min-w-0">{children}</div>
            {footer && (
              <div className="pt-3 border-t border-[var(--divider)] flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2 shrink-0">
                {footer}
              </div>
            )}
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export type AdaptiveDialogProps = ModalProps;

export function AdaptiveDialog({
  size = "md",
  hideHeader,
  ...props
}: AdaptiveDialogProps) {
  const isMobile = useIsMobileViewport();
  if (isMobile) {
    return <BottomSheet {...props} />;
  }
  return <Modal {...props} size={size} hideHeader={hideHeader} />;
}
