import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import {
  CSSProperties,
  ReactNode,
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { OverlayLayerContext, overlayDialogLayer, useOverlayLayer } from "../lib/overlayLayer";
import { useScrollLock } from "../lib/scrollLock";

export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767px)").matches
      : false,
  );

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    )
      return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

/**
 * Tracks the visual viewport so a bottom-anchored sheet stays above the
 * software keyboard (iOS keeps the layout viewport behind the keyboard).
 */
function useVisualViewportInset(active: boolean): { bottom: number; height: number | null } {
  const [state, setState] = useState<{ bottom: number; height: number | null }>({ bottom: 0, height: null });
  useEffect(() => {
    if (!active || typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;
    const update = () => {
      const bottom = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setState((prev) => (prev.bottom === bottom && prev.height === vv.height ? prev : { bottom, height: vv.height }));
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [active]);
  return state;
}

export type ModalFooterLayout = "stack" | "row";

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
  /** Mobile BottomSheet footer: stacked full-width buttons (default) or one compact row. Ignored by Modal. */
  footerLayout?: ModalFooterLayout;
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
  footerLayout: _footerLayout,
  children,
  preventClose = false,
  hideHeader = false,
  nested = false,
  role = "dialog",
  initialFocusRef,
  className,
}: ModalProps) {
  useScrollLock(open);
  const parentLayer = useOverlayLayer();
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const childCountRef = useRef(0);
  const registerChildLayer = useCallback(() => {
    childCountRef.current += 1;
    return () => {
      childCountRef.current = Math.max(0, childCountRef.current - 1);
    };
  }, []);
  const registerParentChildLayer = parentLayer.registerChildLayer;
  useEffect(() => {
    if (!open || !registerParentChildLayer) return;
    return registerParentChildLayer();
  }, [open, registerParentChildLayer]);
  const depth = parentLayer.depth > 0 ? parentLayer.depth + 1 : nested ? 2 : 1;
  const { scrimZ, dialogZ, popupZ } = overlayDialogLayer(depth);
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if ((preventClose || childCountRef.current > 0) && !next) return;
        onOpenChange(next);
      }}
      modal
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="modal-overlay"
          style={{ zIndex: scrimZ }}
        />
        <DialogPrimitive.Content
          role={role}
          data-modal="true"
          data-layer-depth={depth}
          style={{ zIndex: dialogZ }}
          onOpenAutoFocus={(e) => {
            if (initialFocusRef?.current) {
              e.preventDefault();
              initialFocusRef.current.focus();
            }
          }}
          onKeyDownCapture={(e) => {
            // React portal event order can differ from Radix's document layer order.
            // Only the focused dialog handles Escape; nested popups retain priority.
            const target = e.target as HTMLElement;
            if (
              e.key !== "Escape" ||
              target.closest(".orb-popover, [role='listbox'], [role='menu']") ||
              target.closest("[data-modal], [data-bottom-sheet]") !==
                e.currentTarget
            )
              return;
            e.preventDefault();
            e.stopPropagation();
            if (!preventClose && childCountRef.current === 0)
              onOpenChange(false);
          }}
          onEscapeKeyDown={(e) => {
            if (preventClose) {
              e.preventDefault();
              return;
            }
            if (childCountRef.current > 0) return;
            if (typeof e.stopImmediatePropagation === "function") {
              e.stopImmediatePropagation();
            }
          }}
          onPointerDownOutside={(e) => {
            if (preventClose || childCountRef.current > 0) e.preventDefault();
          }}
          className="modal-positioner"
        >
          <OverlayLayerContext.Provider
            value={{
              depth,
              zIndex: popupZ,
              dialogZIndex: dialogZ + 30,
              portalContainer: portalEl,
              registerChildLayer,
            }}
          >
            <div
              className={cn("modal-panel", className)}
              style={{ "--modal-width": MODAL_WIDTHS[size] } as CSSProperties}
            >
              {!hideHeader && (
                <div className="modal-header orb:flex orb:items-start orb:justify-between orb:gap-3 orb:pb-3 orb:sm:pb-5 orb:[@media(max-height:520px)]:pb-2">
                  <div className="orb:min-w-0 orb:flex-1">
                    <DialogPrimitive.Title className="orb:text-[20px] orb:leading-[26px] orb:sm:text-[22px] orb:sm:leading-[28px] orb:font-semibold orb:text-[var(--text)] orb:break-words">
                      {title}
                    </DialogPrimitive.Title>
                    {description && (
                      <DialogPrimitive.Description className="orb:mt-1.5 orb:text-[14px] orb:leading-[20px] orb:text-[var(--secondary)] orb:break-words">
                        {description}
                      </DialogPrimitive.Description>
                    )}
                  </div>
                  <DialogPrimitive.Close
                    aria-label="Закрыть"
                    disabled={preventClose}
                    className="orb:w-11 orb:h-11 orb:md:w-8 orb:md:h-8 orb:-mr-1.5 orb:-mt-1.5 orb:md:m-0 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer orb:shrink-0 orb:disabled:opacity-50 orb:disabled:cursor-not-allowed"
                  >
                    <X
                      className="orb:w-4 orb:h-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </DialogPrimitive.Close>
                </div>
              )}

              <div className="modal-body orb-scrollbar orb:flex-1 orb:min-h-0">
                {children}
              </div>

              {footer && (
                <div className="modal-footer orb:pt-3 orb:sm:pt-5 orb:[@media(max-height:520px)]:pt-2 orb:flex orb:flex-col-reverse orb:sm:flex-row orb:sm:flex-wrap orb:sm:items-center orb:sm:justify-end orb:gap-2 orb:sm:gap-3">
                  {footer}
                </div>
              )}
            </div>
          </OverlayLayerContext.Provider>
          <div ref={setPortalEl} className="orb:pointer-events-auto" />
        </DialogPrimitive.Content>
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
  footerLayout?: ModalFooterLayout;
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
  footerLayout = "stack",
  children,
  preventClose = false,
  nested = false,
  role = "dialog",
  initialFocusRef,
  className,
}: BottomSheetProps) {
  useScrollLock(open);
  const viewport = useVisualViewportInset(open);
  const parentLayer = useOverlayLayer();
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const childCountRef = useRef(0);
  const registerChildLayer = useCallback(() => {
    childCountRef.current += 1;
    return () => {
      childCountRef.current = Math.max(0, childCountRef.current - 1);
    };
  }, []);
  const registerParentChildLayer = parentLayer.registerChildLayer;
  useEffect(() => {
    if (!open || !registerParentChildLayer) return;
    return registerParentChildLayer();
  }, [open, registerParentChildLayer]);
  const depth = parentLayer.depth > 0 ? parentLayer.depth + 1 : nested ? 2 : 1;
  const { scrimZ, dialogZ, popupZ } = overlayDialogLayer(depth);
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if ((preventClose || childCountRef.current > 0) && !next) return;
        onOpenChange(next);
      }}
      modal
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="modal-overlay"
          style={{ zIndex: scrimZ }}
        />
        <div
          style={{ zIndex: dialogZ, bottom: viewport.bottom }}
          className="orb:fixed orb:inset-x-0 orb:flex orb:justify-center orb:pointer-events-none orb:px-0 orb:sm:px-3"
        >
          <DialogPrimitive.Content
            role={role}
            data-bottom-sheet="true"
            data-layer-depth={depth}
            style={viewport.height ? { maxHeight: `calc(${viewport.height}px - env(safe-area-inset-top, 0px) - 12px)` } : undefined}
            onOpenAutoFocus={(e) => {
              if (initialFocusRef?.current) {
                e.preventDefault();
                initialFocusRef.current.focus();
              }
            }}
            onKeyDownCapture={(e) => {
              // React portal event order can differ from Radix's document layer order.
              // Only the focused dialog handles Escape; nested popups retain priority.
              const target = e.target as HTMLElement;
              if (
                e.key !== "Escape" ||
                target.closest(
                  ".orb-popover, [role='listbox'], [role='menu']",
                ) ||
                target.closest("[data-modal], [data-bottom-sheet]") !==
                  e.currentTarget
              )
                return;
              e.preventDefault();
              e.stopPropagation();
              if (!preventClose && childCountRef.current === 0)
                onOpenChange(false);
            }}
            onEscapeKeyDown={(e) => {
              if (preventClose) {
                e.preventDefault();
                return;
              }
              if (childCountRef.current > 0) return;
              if (typeof e.stopImmediatePropagation === "function") {
                e.stopImmediatePropagation();
              }
            }}
            onPointerDownOutside={(e) => {
              if (preventClose || childCountRef.current > 0) e.preventDefault();
            }}
            className={cn(
              "orb:box-border orb:pointer-events-auto orb:w-full orb:max-w-[560px] orb:rounded-t-[22px] orb:border orb:border-b-0 orb:border-[var(--modal-border)] orb:bg-[var(--modal-fallback)] orb:shadow-xl orb:p-4 orb:pb-[calc(16px+env(safe-area-inset-bottom,0px))] orb:max-h-[calc(100dvh-env(safe-area-inset-top,0px)-12px)] orb:flex orb:flex-col orb:min-w-0",
              className,
            )}
          >
            <OverlayLayerContext.Provider
              value={{
                depth,
                zIndex: popupZ,
                dialogZIndex: dialogZ + 30,
                portalContainer: portalEl,
                registerChildLayer,
              }}
            >
              <div
                className="orb:mx-auto orb:mb-2 orb:h-1 orb:w-10 orb:rounded-full orb:bg-[var(--border)] orb:shrink-0"
                aria-hidden="true"
              />
              <div className="orb:flex orb:items-start orb:justify-between orb:gap-3 orb:pb-3 orb:border-b orb:border-[var(--divider)] orb:shrink-0">
                <div className="orb:min-w-0 orb:flex-1">
                  <DialogPrimitive.Title className="orb:text-[18px] orb:leading-[24px] orb:font-semibold orb:text-[var(--text)] orb:break-words">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className="orb:mt-1 orb:text-[13px] orb:leading-[18px] orb:text-[var(--secondary)] orb:break-words">
                      {description}
                    </DialogPrimitive.Description>
                  )}
                </div>
                <DialogPrimitive.Close
                  aria-label="Закрыть"
                  disabled={preventClose}
                  className="orb:w-[44px] orb:h-[44px] orb:md:w-8 orb:md:h-8 orb:-mr-1.5 orb:-mt-1.5 orb:md:m-0 orb:rounded-full orb:inline-flex orb:items-center orb:justify-center orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)] orb:transition-colors orb:cursor-pointer orb:shrink-0 orb:disabled:opacity-50"
                >
                  <X
                    className="orb:w-4 orb:h-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </DialogPrimitive.Close>
              </div>
              <div className="orb:py-3 orb:overflow-y-auto orb-scrollbar orb:flex-1 orb:min-h-0 orb:min-w-0">
                {children}
              </div>
              {footer && (
                <div
                  data-footer-layout={footerLayout}
                  className={cn(
                    "orb:pt-3 orb:border-t orb:border-[var(--divider)] orb:flex orb:sm:flex-row orb:sm:flex-wrap orb:sm:items-center orb:sm:justify-end orb:gap-2 orb:shrink-0",
                    footerLayout === "row"
                      ? "orb:flex-row orb:flex-wrap orb:[&>*]:flex-1 orb:[&>*]:min-w-[120px] orb:sm:[&>*]:flex-none"
                      : "orb:flex-col-reverse",
                  )}
                >
                  {footer}
                </div>
              )}
            </OverlayLayerContext.Provider>
            <div ref={setPortalEl} className="orb:pointer-events-auto" />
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
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (props.open && !wasOpenRef.current) {
      const active = typeof document !== "undefined" ? document.activeElement : null;
      openerRef.current = active instanceof HTMLElement ? active : null;
    } else if (!props.open && wasOpenRef.current) {
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        requestAnimationFrame(() => {
          if (document.activeElement === document.body || !document.activeElement) {
            opener.focus();
          }
        });
      }
    }
    wasOpenRef.current = props.open;
  }, [props.open]);

  if (isMobile) {
    return <BottomSheet {...props} />;
  }
  return <Modal {...props} size={size} hideHeader={hideHeader} />;
}
