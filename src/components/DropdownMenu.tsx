import { ChevronRight } from "lucide-react";
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { ReactNode, createContext, forwardRef, useContext, useState, type RefObject } from "react";
import { cn } from "../lib/cn";
import { overlayGeometry, useOverlayAnchor, useOverlayLayer } from "../lib/overlayLayer";

const MenuAnchor = createContext<RefObject<HTMLButtonElement | null> | null>(null);
export function DropdownMenu({ modal = false, open, defaultOpen = false, onOpenChange, ...props }: DropdownPrimitive.DropdownMenuProps) {
  const [internalOpen, setOpen] = useState(defaultOpen);
  const shown = open ?? internalOpen;
  const change = (next: boolean) => { setOpen(next); onOpenChange?.(next); };
  const anchor = useOverlayAnchor(shown, () => change(false));
  return <MenuAnchor.Provider value={anchor}><DropdownPrimitive.Root modal={modal} open={shown} onOpenChange={change} {...props} /></MenuAnchor.Provider>;
}
export const DropdownMenuTrigger = forwardRef<HTMLButtonElement, DropdownPrimitive.DropdownMenuTriggerProps>(function DropdownMenuTrigger(props, ref) {
  const anchor = useContext(MenuAnchor);
  return <DropdownPrimitive.Trigger {...props} ref={node => { if (anchor) anchor.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }} />;
});

export function DropdownMenuContent({
  children,
  align = "end",
  className,
}: {
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const { zIndex, portalContainer } = useOverlayLayer();
  return (
    <DropdownPrimitive.Portal container={portalContainer ?? undefined}>
      <DropdownPrimitive.Content
        align={align}
        {...overlayGeometry}
        style={{ zIndex }}
        className={cn(
          "orb-popover orb:min-w-[200px] orb:max-w-[320px] orb:max-h-[var(--radix-dropdown-menu-content-available-height)] orb:overflow-y-auto orb-scrollbar orb:p-[6px] orb:outline-none",
          className,
        )}
      >
        {children}
      </DropdownPrimitive.Content>
    </DropdownPrimitive.Portal>
  );
}

export function DropdownMenuItem({
  children,
  destructive = false,
  className,
  ...props
}: DropdownPrimitive.DropdownMenuItemProps & { destructive?: boolean }) {
  return (
    <DropdownPrimitive.Item
      className={cn(
        "orb:flex orb:items-center orb:gap-[10px] orb:min-h-[44px] orb:md:min-h-[38px] orb:px-2.5 orb:py-1.5 orb:rounded-[10px] orb:text-[14px] orb:leading-[20px] orb:outline-none orb:cursor-pointer orb:select-none orb:transition-colors orb:data-[disabled]:opacity-50 orb:data-[disabled]:cursor-not-allowed",
        destructive
          ? "orb:text-[var(--danger)] orb:data-[highlighted]:bg-[var(--icon-danger-bg)]/60"
          : "orb:text-[var(--text)] orb:data-[highlighted]:bg-[var(--input)]",
        className,
      )}
      {...props}
    >
      {children}
    </DropdownPrimitive.Item>
  );
}

export function DropdownMenuSeparator() {
  return <DropdownPrimitive.Separator className="orb:my-1 orb:h-px orb:bg-[var(--divider)]" />;
}

export function DropdownMenuLabel({ children }: { children: ReactNode }) {
  return (
    <DropdownPrimitive.Label className="orb:px-2.5 orb:py-1.5 orb:text-[12px] orb:leading-[16px] orb:font-medium orb:text-[var(--muted)]">
      {children}
    </DropdownPrimitive.Label>
  );
}

export const DropdownMenuSub = DropdownPrimitive.Sub;
export function DropdownMenuSubTrigger({ children, className, ...props }: DropdownPrimitive.DropdownMenuSubTriggerProps) {
  return <DropdownPrimitive.SubTrigger {...props} className={cn("orb:min-h-11 orb:flex orb:items-center orb:justify-between orb:gap-3 orb:rounded-[var(--r-md)] orb:px-3 orb:text-sm orb:outline-none orb:cursor-pointer orb:data-[highlighted]:bg-[var(--input)]", className)}>{children}<ChevronRight size={16} aria-hidden="true" /></DropdownPrimitive.SubTrigger>;
}
export function DropdownMenuSubContent({ className, ...props }: DropdownPrimitive.DropdownMenuSubContentProps) {
  const { zIndex, portalContainer } = useOverlayLayer();
  return <DropdownPrimitive.Portal container={portalContainer ?? undefined}><DropdownPrimitive.SubContent
    {...overlayGeometry} {...props} style={{ ...props.style, zIndex: zIndex + 10 }} className={cn("orb-popover orb:min-w-[180px] orb:p-1.5 orb:outline-none", className)} /></DropdownPrimitive.Portal>;
}
