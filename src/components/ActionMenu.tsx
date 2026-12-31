import * as PopoverPrimitive from "@radix-ui/react-popover";
import { LucideIcon } from "lucide-react";
import {
  cloneElement,
  isValidElement,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { type OverlayPlacement, useOverlayPlacement } from "../lib/overlayPlacement";
import { cn } from "../lib/cn";
import { overlayGeometry, useOverlayAnchor, useOverlayLayer } from "../lib/overlayLayer";
import { ConfirmDialog, ConfirmDialogTone } from "./ConfirmDialog";
import { Divider } from "./Divider";
import { InlineLoader } from "./FluidLoader";
import { IconTile } from "./IconTile";
import { BottomSheet, useIsMobileViewport } from "./Modal";
import { PopoverArrow } from "./Popover";
import { ScrollArea } from "./ScrollArea";
import { Tooltip, TooltipProvider } from "./Tooltip";

export type ActionMenuIcon = LucideIcon | ReactNode;

export interface ActionMenuHeader {
  icon?: ActionMenuIcon;
  title: string;
  subtitle?: string;
}

export interface ActionMenuConfirm {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
  destructive?: boolean;
  pending?: boolean;
  error?: string | null;
}

export interface ActionMenuQuickAction {
  id: string;
  label: string;
  icon: ActionMenuIcon;
  onSelect?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  closeOnSelect?: boolean;
}

export interface ActionMenuItem {
  id: string;
  label: string;
  icon?: ActionMenuIcon;
  onSelect?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  closeOnSelect?: boolean;
  confirm?: ActionMenuConfirm;
}

export interface ActionMenuControl {
  id: string;
  tooltip: string;
  icon: ActionMenuIcon;
  onSelect?: () => void;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  closeOnSelect?: boolean;
}

export interface ActionMenuProps {
  trigger: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  header?: ActionMenuHeader;
  quickActions?: ActionMenuQuickAction[];
  actions?: ActionMenuItem[];
  controls?: ActionMenuControl[];
  dangerActions?: ActionMenuItem[];
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  showArrow?: boolean;
  placement?: OverlayPlacement;
  sideOffset?: number;
  ariaLabel?: string;
  className?: string;
}

function renderIcon(icon: ActionMenuIcon | undefined, sizeClass: string, loaderSize: 16 | 24, loading?: boolean) {
  if (loading) {
    return (
      <span aria-hidden="true" className="orb:inline-flex orb:shrink-0">
        <InlineLoader size={loaderSize} />
      </span>
    );
  }
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  const Icon = icon as LucideIcon;
  return <Icon className={cn(sizeClass, "orb:shrink-0")} strokeWidth={1.75} aria-hidden="true" />;
}

export function ActionMenu({
  trigger,
  open: openProp,
  onOpenChange,
  header,
  quickActions,
  actions,
  controls,
  dangerActions,
  align = "end",
  side = "bottom",
  showArrow = true,
  placement,
  sideOffset,
  ariaLabel,
  className,
}: ActionMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<ActionMenuItem | null>(null);
  const isMobile = useIsMobileViewport();
  const { zIndex, portalContainer, registerChildLayer } = useOverlayLayer();
  const menuRef = useRef<HTMLDivElement>(null);

  const isOpen = openProp ?? internalOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const anchor = useOverlayAnchor<HTMLButtonElement>(isOpen && !isMobile, () => setOpen(false));
  const offset = sideOffset ?? (placement && showArrow ? 2 : showArrow ? 18 : overlayGeometry.sideOffset);
  const position = useOverlayPlacement(isOpen && !isMobile, anchor, side, placement, offset, showArrow ? 16 : 0);

  useEffect(() => {
    if (!isOpen || isMobile || !registerChildLayer) return;
    return registerChildLayer();
  }, [isOpen, isMobile, registerChildLayer]);

  const handleActionActivate = (
    item: {
      disabled?: boolean;
      loading?: boolean;
      confirm?: ActionMenuConfirm;
      closeOnSelect?: boolean;
      onSelect?: () => void;
    },
    defaultClose: boolean,
  ) => {
    if (item.disabled || item.loading) return;
    if (item.confirm) {
      setOpen(false);
      setPendingConfirm(item as ActionMenuItem);
      return;
    }
    item.onSelect?.();
    if (item.closeOnSelect ?? defaultClose) {
      setOpen(false);
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== "ArrowDown" &&
      event.key !== "ArrowUp" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    const container = menuRef.current;
    if (!container) return;
    const items = Array.from(
      container.querySelectorAll<HTMLElement>(
        '[data-action-menu-item="true"]:not([disabled]):not([aria-disabled="true"])',
      ),
    );
    if (items.length === 0) return;
    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Home") {
      items[0]?.focus();
      return;
    }
    if (event.key === "End") {
      items[items.length - 1]?.focus();
      return;
    }
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex =
      currentIndex === -1
        ? delta > 0
          ? 0
          : items.length - 1
        : (currentIndex + delta + items.length) % items.length;
    items[nextIndex]?.focus();
  };

  const renderHeaderIcon = () => {
    if (!header?.icon) return null;
    if (isValidElement(header.icon)) {
      return (
        <span className="orb:inline-flex orb:items-center orb:justify-center orb:w-7 orb:h-7 orb:rounded-[9px] orb:bg-[var(--icon-tile-bg)] orb:text-[var(--icon-tile-ink)] orb:shrink-0">
          {header.icon}
        </span>
      );
    }
    return <IconTile icon={header.icon as LucideIcon} size="sm" tone="accent" />;
  };

  const sections: Array<{ key: string; node: ReactNode }> = [];

  if (header && !isMobile) {
    sections.push({
      key: "header",
      node: (
        <div className="orb:flex orb:items-center orb:gap-2.5 orb:px-1 orb:py-0.5 orb:min-w-0">
          {renderHeaderIcon()}
          <div className="orb:min-w-0 orb:flex-1">
            <div className="orb:text-[14px] orb:leading-[20px] orb:font-semibold orb:text-[var(--text)] orb:truncate">
              {header.title}
            </div>
            {header.subtitle && (
              <div className="orb:text-[12px] orb:leading-[16px] orb:text-[var(--muted)] orb:truncate">
                {header.subtitle}
              </div>
            )}
          </div>
        </div>
      ),
    });
  }

  if (quickActions && quickActions.length > 0) {
    sections.push({
      key: "quick",
      node: (
        <div
          className="orb:grid orb:grid-flow-col orb:auto-cols-fr orb:gap-1.5"
          data-action-menu-group="quick"
        >
          {quickActions.map((qa) => {
            const isBlocked = Boolean(qa.disabled || qa.loading);
            const sharedClass = cn(
              "orb:flex orb:flex-col orb:items-center orb:justify-center orb:gap-1 orb:min-h-[60px] orb:px-2 orb:py-2 orb:rounded-[12px] orb:text-[12px] orb:leading-[16px] orb:font-medium orb:transition-[background-color,color,opacity,transform] orb:duration-[120ms] orb:ease-[var(--ease)] orb:select-none orb:focus-visible:outline-2 orb:focus-visible:outline-offset-1 orb:focus-visible:outline-[var(--accent-ink)]",
              qa.active
                ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                : "orb:bg-[var(--input)]/70 orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
              isBlocked ? "orb:opacity-50 orb:cursor-not-allowed" : "orb:cursor-pointer orb:active:scale-[0.98]",
            );

            if (qa.href && !isBlocked) {
              return (
                <a
                  key={qa.id}
                  href={qa.href}
                  target={qa.target}
                  rel={qa.rel}
                  data-action-menu-item="true"
                  onClick={() => {
                    qa.onSelect?.();
                    if (qa.closeOnSelect ?? true) setOpen(false);
                  }}
                  className={sharedClass}
                >
                  {renderIcon(qa.icon, "orb:w-5 orb:h-5", 16, qa.loading)}
                  <span className="orb:truncate orb:max-w-full">{qa.label}</span>
                </a>
              );
            }

            return (
              <button
                key={qa.id}
                type="button"
                disabled={isBlocked}
                aria-disabled={isBlocked || undefined}
                aria-busy={qa.loading || undefined}
                aria-pressed={qa.active !== undefined ? qa.active : undefined}
                data-action-menu-item="true"
                onClick={() => handleActionActivate(qa, true)}
                className={sharedClass}
              >
                {renderIcon(qa.icon, "orb:w-5 orb:h-5", 16, qa.loading)}
                <span className="orb:truncate orb:max-w-full">{qa.label}</span>
              </button>
            );
          })}
        </div>
      ),
    });
  }

  const renderActionRow = (item: ActionMenuItem, danger: boolean) => {
    const isBlocked = Boolean(item.disabled || item.loading);
    const sharedClass = cn(
      "orb:w-full orb:flex orb:items-center orb:gap-2.5 orb:min-h-[34px] orb:px-2.5 orb:py-1 orb:rounded-[10px] orb:text-[13.5px] orb:leading-[18px] orb:text-left orb:transition-colors orb:select-none orb:focus-visible:outline-2 orb:focus-visible:outline-offset-1 orb:focus-visible:outline-[var(--accent-ink)]",
      danger
        ? "orb:text-[var(--danger)] orb:hover:bg-[var(--icon-danger-bg)]/60"
        : item.active
          ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)] orb:font-medium"
          : "orb:text-[var(--text)] orb:hover:bg-[var(--input)]",
      isBlocked ? "orb:opacity-50 orb:cursor-not-allowed" : "orb:cursor-pointer",
    );

    if (item.href && !isBlocked) {
      return (
        <a
          key={item.id}
          href={item.href}
          target={item.target}
          rel={item.rel}
          data-action-menu-item="true"
          onClick={() => {
            item.onSelect?.();
            if (item.closeOnSelect ?? true) setOpen(false);
          }}
          className={sharedClass}
        >
          {renderIcon(item.icon, "orb:w-4 orb:h-4", 16, item.loading)}
          <span className="orb:flex-1 orb:min-w-0 orb:break-words">{item.label}</span>
        </a>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        disabled={isBlocked}
        aria-disabled={isBlocked || undefined}
        aria-busy={item.loading || undefined}
        data-action-menu-item="true"
        onClick={() => handleActionActivate(item, true)}
        className={sharedClass}
      >
        {renderIcon(item.icon, "orb:w-4 orb:h-4", 16, item.loading)}
        <span className="orb:flex-1 orb:min-w-0 orb:break-words">{item.label}</span>
      </button>
    );
  };

  if (actions && actions.length > 0) {
    sections.push({
      key: "actions",
      node: (
        <div className="orb:flex orb:flex-col orb:gap-0.5" data-action-menu-group="actions">
          {actions.map((item) => renderActionRow(item, false))}
        </div>
      ),
    });
  }

  if (controls && controls.length > 0) {
    sections.push({
      key: "controls",
      node: (
        <TooltipProvider>
          <div
            className="orb:flex orb:items-center orb:flex-wrap orb:gap-1.5"
            data-action-menu-group="controls"
          >
            {controls.map((ctrl) => {
              const isBlocked = Boolean(ctrl.disabled || ctrl.loading);
              return (
                <Tooltip key={ctrl.id} content={ctrl.tooltip}>
                  <button
                    type="button"
                    disabled={isBlocked}
                    aria-disabled={isBlocked || undefined}
                    aria-busy={ctrl.loading || undefined}
                    aria-label={ctrl.tooltip}
                    aria-pressed={ctrl.active !== undefined ? ctrl.active : undefined}
                    data-action-menu-item="true"
                    onClick={() => handleActionActivate(ctrl, false)}
                    className={cn(
                      "orb:w-10 orb:h-10 orb:rounded-[12px] orb:inline-flex orb:items-center orb:justify-center orb:shrink-0 orb:transition-colors orb:select-none orb:focus-visible:outline-2 orb:focus-visible:outline-offset-1 orb:focus-visible:outline-[var(--accent-ink)]",
                      ctrl.active
                        ? "orb:bg-[var(--accent-soft)] orb:text-[var(--accent-ink)]"
                        : "orb:bg-[var(--input)]/60 orb:text-[var(--secondary)] orb:hover:bg-[var(--input)] orb:hover:text-[var(--text)]",
                      isBlocked ? "orb:opacity-50 orb:cursor-not-allowed" : "orb:cursor-pointer",
                    )}
                  >
                    {renderIcon(ctrl.icon, "orb:w-4 orb:h-4", 16, ctrl.loading)}
                  </button>
                </Tooltip>
              );
            })}
          </div>
        </TooltipProvider>
      ),
    });
  }

  if (dangerActions && dangerActions.length > 0) {
    sections.push({
      key: "danger",
      node: (
        <div className="orb:flex orb:flex-col orb:gap-0.5" data-action-menu-group="danger">
          {dangerActions.map((item) => renderActionRow(item, true))}
        </div>
      ),
    });
  }

  const menuBody = (
    <div
      ref={menuRef}
      onKeyDown={handleMenuKeyDown}
      className="orb:flex orb:flex-col orb:gap-1.5"
    >
      {sections.map((section, index) => (
        <div key={section.key} className="orb:contents">
          {index > 0 && <Divider />}
          {section.node}
        </div>
      ))}
    </div>
  );

  const mobileTrigger = isValidElement(trigger)
    ? cloneElement(
        trigger as ReactElement<{
          onClick?: (event: MouseEvent) => void;
          "aria-expanded"?: boolean;
          "aria-haspopup"?: string;
        }>,
        {
          onClick: (event: MouseEvent) => {
            (trigger.props as { onClick?: (e: MouseEvent) => void }).onClick?.(event);
            if (!event.defaultPrevented) setOpen(true);
          },
          "aria-expanded": isOpen,
          "aria-haspopup": "dialog",
        },
      )
    : (
      <span className="orb:inline-flex" onClick={() => setOpen(true)}>
        {trigger}
      </span>
    );

  return (
    <>
      {isMobile ? (
        <>
          {mobileTrigger}
          <BottomSheet
            open={isOpen}
            onOpenChange={setOpen}
            title={header?.title ?? ariaLabel ?? "Действия"}
            description={header?.subtitle}
            className={className}
          >
            <div className="orb:px-0.5">{menuBody}</div>
          </BottomSheet>
        </>
      ) : (
        <PopoverPrimitive.Root open={isOpen} onOpenChange={setOpen} modal={false}>
          <PopoverPrimitive.Trigger asChild ref={anchor}>{trigger}</PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
            <PopoverPrimitive.Content
              align={align}
              side={position.side}
              {...overlayGeometry}
              sideOffset={offset}
              collisionPadding={position.padding}
              collisionBoundary={placement?.collisionBoundary}
              ref={position.panel}
              arrowPadding={placement ? 0 : 6}
              data-orb-placement={position.measuring ? undefined : placement?.mode}
              data-orb-arrow={showArrow ? "true" : undefined}
              aria-label={ariaLabel ?? header?.title}
              style={{
                zIndex,
                visibility: position.measuring ? "hidden" : undefined,
                maxWidth: position.maxWidth === undefined ? undefined : Math.min(position.maxWidth, 360),
                minWidth: placement ? 0 : undefined,
              }}
              className={cn(
                "orb-popover orb:min-w-[min(260px,calc(100vw-24px))] orb:w-max orb:max-w-[min(360px,calc(100vw-24px))] orb:p-2.5 orb:outline-none",
                className,
              )}
            >
              <ScrollArea
                ref={position.body}
                maxHeight={
                  position.maxHeight !== undefined
                    ? Math.max(0, position.maxHeight - 22)
                    : showArrow
                    ? "calc(min(var(--radix-popover-content-available-height, 85dvh), 85dvh) - 38px)"
                    : "calc(min(var(--radix-popover-content-available-height, 85dvh), 85dvh) - 22px)"
                }
                scrollbarGutter={false}
              >
                {menuBody}
              </ScrollArea>
              {showArrow && <PopoverArrow width={placement ? 20 : undefined} />}
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      )}

      {pendingConfirm?.confirm && (
        <ConfirmDialog
          open={Boolean(pendingConfirm)}
          onOpenChange={(next) => {
            if (!next) setPendingConfirm(null);
          }}
          title={pendingConfirm.confirm.title}
          description={pendingConfirm.confirm.description}
          confirmLabel={pendingConfirm.confirm.confirmLabel}
          cancelLabel={pendingConfirm.confirm.cancelLabel}
          tone={pendingConfirm.confirm.tone ?? "danger"}
          destructive={pendingConfirm.confirm.destructive ?? true}
          pending={pendingConfirm.confirm.pending}
          error={pendingConfirm.confirm.error}
          onConfirm={async () => {
            await pendingConfirm.onSelect?.();
            setPendingConfirm(null);
          }}
        />
      )}
    </>
  );
}
