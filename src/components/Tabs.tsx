import * as TabsPrimitive from "@radix-ui/react-tabs";
import { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "../lib/cn";

export const Tabs = TabsPrimitive.Root;

export interface TabsListProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: "pill" | "underline";
}

export function TabsList({ className, variant = "pill", ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn(
        "orb:inline-flex orb:items-center orb:max-w-full orb:overflow-x-auto orb-scrollbar",
        variant === "pill"
          ? "orb:p-1 orb:rounded-[14px] orb:bg-[var(--input)] orb:border orb:border-[var(--border)] orb:gap-1"
          : "orb:border-b orb:border-[var(--divider)] orb:gap-4",
        className,
      )}
      {...props}
    />
  );
}

export interface TabsTriggerProps extends ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  variant?: "pill" | "underline";
  badge?: ReactNode;
}

export function TabsTrigger({
  className,
  variant = "pill",
  badge,
  children,
  ...props
}: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "orb:inline-flex orb:items-center orb:justify-center orb:gap-2 orb:whitespace-nowrap orb:font-medium orb:transition-all orb:cursor-pointer orb:disabled:opacity-50 orb:disabled:pointer-events-none",
        variant === "pill"
          ? "orb:min-h-[44px] orb:md:min-h-[34px] orb:px-3 orb:py-1.5 orb:rounded-[10px] orb:text-[13px] orb:text-[var(--secondary)] orb:hover:text-[var(--text)] orb:data-[state=active]:bg-[var(--raised)] orb:data-[state=active]:text-[var(--text)] orb:data-[state=active]:shadow-xs"
          : "orb:min-h-[44px] orb:md:min-h-0 orb:pb-2.5 orb:-mb-px orb:border-b-2 orb:border-transparent orb:text-[14px] orb:text-[var(--secondary)] orb:hover:text-[var(--text)] orb:data-[state=active]:border-[var(--accent-ink)] orb:data-[state=active]:text-[var(--accent-ink)]",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {badge}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn("orb:mt-4 orb:focus-visible:outline-none", className)}
      {...props}
    />
  );
}
