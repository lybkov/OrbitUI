import { createContext, forwardRef, useContext, useState, type RefObject } from "react";
import { ChevronRight } from "lucide-react";
import * as Menu from "@radix-ui/react-context-menu";
import { cn } from "../lib/cn";
import { overlayGeometry, useOverlayAnchor, useOverlayLayer } from "../lib/overlayLayer";

const ContextAnchor = createContext<RefObject<HTMLSpanElement | null> | null>(null);
export function ContextMenu({ onOpenChange, ...props }: Menu.ContextMenuProps) {
  const [open, setOpen] = useState(false);
  const [generation, setGeneration] = useState(0);
  const anchor = useOverlayAnchor<HTMLSpanElement>(open, () => { setOpen(false); setGeneration(value => value + 1); onOpenChange?.(false); });
  return <ContextAnchor.Provider value={anchor}><Menu.Root key={generation} {...props} onOpenChange={next => { setOpen(next); onOpenChange?.(next); }} /></ContextAnchor.Provider>;
}
export const ContextMenuTrigger = forwardRef<HTMLSpanElement, Menu.ContextMenuTriggerProps>(function ContextMenuTrigger(props, ref) {
  const anchor = useContext(ContextAnchor);
  return <Menu.Trigger {...props} ref={node => { if (anchor) anchor.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }} />;
});
export const ContextMenuSub = Menu.Sub;
export function ContextMenuSubTrigger({ children, className, ...props }: Menu.ContextMenuSubTriggerProps) {
  return <Menu.SubTrigger {...props} className={cn("orb:min-h-11 orb:flex orb:items-center orb:justify-between orb:gap-3 orb:rounded-[var(--r-md)] orb:px-3 orb:text-sm orb:outline-none orb:cursor-pointer orb:data-[highlighted]:bg-[var(--input)]", className)}>{children}<ChevronRight size={16} aria-hidden="true" /></Menu.SubTrigger>;
}
export function ContextMenuContent({ className, ...props }: Menu.ContextMenuContentProps) {
  const { zIndex, portalContainer } = useOverlayLayer();
  return <Menu.Portal container={portalContainer ?? undefined}><Menu.Content {...overlayGeometry} {...props}
    style={{ ...props.style, zIndex }} className={cn("orb-popover orb:min-w-[180px] orb:p-1.5 orb:outline-none", className)} /></Menu.Portal>;
}
export function ContextMenuSubContent({ className, ...props }: Menu.ContextMenuSubContentProps) {
  const { zIndex, portalContainer } = useOverlayLayer();
  return <Menu.Portal container={portalContainer ?? undefined}><Menu.SubContent {...overlayGeometry} {...props}
    style={{ ...props.style, zIndex: zIndex + 10 }} className={cn("orb-popover orb:min-w-[180px] orb:p-1.5 orb:outline-none", className)} /></Menu.Portal>;
}
export function ContextMenuItem({ className, ...props }: Menu.ContextMenuItemProps) {
  return <Menu.Item {...props} className={cn("orb:min-h-11 orb:flex orb:items-center orb:rounded-[var(--r-md)] orb:px-3 orb:text-sm orb:outline-none orb:cursor-pointer orb:data-[highlighted]:bg-[var(--input)] orb:data-[disabled]:opacity-50", className)} />;
}
