import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { ReactNode } from "react";
import { cn } from "../lib/cn";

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
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        align={align}
        sideOffset={8}
        collisionPadding={12}
        className={cn(
          "orb-popover z-[var(--z-menu)] min-w-[200px] max-w-[320px] rounded-[14px] p-[6px] outline-none",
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
        "flex items-center gap-[10px] min-h-[38px] px-2.5 py-1.5 rounded-[10px] text-[14px] leading-[20px] outline-none cursor-pointer select-none transition-colors data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
        destructive
          ? "text-[var(--danger)] data-[highlighted]:bg-[var(--icon-danger-bg)]/60"
          : "text-[var(--text)] data-[highlighted]:bg-[var(--input)]",
        className,
      )}
      {...props}
    >
      {children}
    </DropdownPrimitive.Item>
  );
}

export function DropdownMenuSeparator() {
  return <DropdownPrimitive.Separator className="my-1 h-px bg-[var(--divider)]" />;
}

export function DropdownMenuLabel({ children }: { children: ReactNode }) {
  return (
    <DropdownPrimitive.Label className="px-2.5 py-1.5 text-[12px] leading-[16px] font-medium text-[var(--muted)]">
      {children}
    </DropdownPrimitive.Label>
  );
}
