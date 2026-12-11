import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { useOverlayLayer } from "../lib/overlayLayer";

export function DropdownMenu({
  modal = false,
  ...props
}: DropdownPrimitive.DropdownMenuProps) {
  return <DropdownPrimitive.Root modal={modal} {...props} />;
}
export const DropdownMenuTrigger = DropdownPrimitive.Trigger;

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
        sideOffset={8}
        collisionPadding={12}
        style={{ zIndex }}
        className={cn(
          "orb-popover orb:min-w-[200px] orb:max-w-[320px] orb:max-h-[var(--radix-dropdown-menu-content-available-height)] orb:overflow-y-auto orb-scrollbar orb:rounded-[14px] orb:p-[6px] orb:outline-none",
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
        "orb:flex orb:items-center orb:gap-[10px] orb:min-h-[38px] orb:px-2.5 orb:py-1.5 orb:rounded-[10px] orb:text-[14px] orb:leading-[20px] orb:outline-none orb:cursor-pointer orb:select-none orb:transition-colors orb:data-[disabled]:opacity-50 orb:data-[disabled]:cursor-not-allowed",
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
